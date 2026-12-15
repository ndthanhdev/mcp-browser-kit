# Design

## Context

See proposal.md (Why). Current state, as shipped by the archived change `2026-12-15-add-fill-text-typing-mode` (see its design.md for the layer-by-layer call path):

- Every layer of `fillTextToElement` / `fillTextToCoordinates` takes a trailing `typing?: FillTyping` argument. It has not been released yet, so its shape can still change.
- `TabDomTools.fill` runs `withActVerify` over strategies ordered by `resolveFillTyping` (threshold `config.autoFastTypingThreshold = 200`) and verifies each attempt against the field's content when that attempt started.
- `typeTextHumanLike` types in bursts sized by `typingBurstSize` to finish within `config.humanTypingBudgetMs` (15 s), and throws `Typed N of M characters…` at the deadline. It iterates UTF-16 code units, so an emoji is typed as two broken halves.
- Rich-text fills select the whole editor and replace it (`fillRichTextExecCommand`, `fillRichTextInputEvents`). Value-type inputs (`VALUE_INPUT_TYPES`) are set in one step.
- `ExtensionToolCall.withPageChange(tabId, action)` wraps every page-modifying call and returns a `PageChange`; the server normalizes it, validates it against `pageChangeOutputSchema` and summarizes it with `formatPageChange`.
- The extension RPC server answers an unknown method with `isOk: false` and `Procedure <name> not found`.
- Biome's `useMaxParams` already needed a suppression for the server's 7-parameter `fillTextToCoordinates`.

## Goals / Non-Goals

**Goals:**
- Typing always runs at the human pace: one character, then a 30–100 ms pause.
- No single call types more than 100 characters, so a typing call takes about 10 s at most on a normal page.
- An agent can always continue: any partial fill tells it exactly how much was written and where to resume.
- An append request can never silently replace a field.

**Non-Goals:**
- The server or extension splitting text across calls on its own.
- Append on value-type inputs.
- Typing modes for rich-text editors (they still fill in one step, now with optional append).
- Changing `"fast"` behavior.

## Decisions

### 1. One options argument instead of positional flags

Replace the trailing `typing?: FillTyping` with `options?: FillTextOptions` at every layer, where `FillTextOptions = { typing?: FillTyping; append?: boolean }` lives in `core-extension/src/types/extension-tools.ts`.

Rationale: a second positional flag would push the server methods to 7–8 parameters and need more lint suppressions, and boolean positional arguments are easy to swap. `typing` is unreleased, so changing the fourth RPC argument from a string to an object breaks nobody; released servers send no fourth argument.

### 2. Append goes through new extension RPC methods

The MCP tools keep one entry point each with `append: true`, but the server calls new extension methods for append: `appendTextToElement(tabId, readablePath, value, options?)` and `appendTextToCoordinates(tabId, x, y, value, options?)`. Non-append fills keep calling `fillTextToElement` / `fillTextToCoordinates`.

Rationale: an extension that predates append ignores unknown arguments, so `fillTextToElement(..., { append: true })` would replace the field and lose earlier pieces. An unknown method instead fails with `Procedure appendTextToElement not found`, which the server turns into `This browser's extension does not support append; update the MCP Browser Kit extension` before anything is written. A small helper, `isMissingProcedureError(error, procedure)`, goes in `core-utils` next to the RPC server so it can be unit-tested.

Alternatives: comparing extension versions (the release that ships append isn't known yet, and version gates drift); a protocol capability list (new infrastructure for one flag).

Inside the extension, `appendTextTo*` and `fillTextTo*` share one implementation with `append` set; the content script needs no version tolerance.

### 3. Typing: one character per pause, at most 100 per call

`typeTextHumanLike(element, chars, { base, deadline })` types `chars` (an array of Unicode code points) after `base` (`""` when replacing, the current value when appending):

- For each character: `keydown`, `keypress`, native-setter update to `base + chars[0..i]`, `input`, `keyup`, then a 30–100 ms pause capped at the time left. No pause after the last character.
- It types at most `config.humanTypingMaxChars` (100) characters of the value.
- The deadline (`config.humanTypingBudgetMs`, 15 s) is checked before each character. When it passes, typing stops.
- It returns the number of characters typed. If that is 0 it throws, so the strategy fails as before.
- `change` is dispatched once after the last typed character.
- Key event fields use `codePointAt(0)`, so emoji and other astral characters are typed whole.

`typingBurstSize` and `AVERAGE_TYPING_PAUSE_MS` are removed. 100 characters × the 100 ms maximum pause is 10 s, well inside the budget; the budget only matters on pages that handle keys slowly.

### 4. Strategies report how much they wrote; verification uses it

Each strategy's `act` returns how many characters it wrote: one-step strategies return the full count, typing returns its count. `fill` keeps the per-attempt baseline from the previous change and adds an expected value per attempt: `base + chars.slice(0, written).join("")`, checked with the existing `verifyFillEffect` (exact match, or any non-empty change for fields that reformat input).

`fill` returns `FillProgress | undefined`: `{ typed: written, total: chars.length, next: chars.slice(written, written + 20).join("") }` when `written < total`. This replaces the "Typed N of M" error: running out of time is now a normal partial result, matching the 100-character cap.

Strategy order is unchanged from the previous change; only `resolveFillTyping`'s threshold moves to `config.humanTypingMaxChars` and counts code points. `config.autoFastTypingThreshold` is removed, so one constant governs both the auto threshold and the per-call cap.

### 5. Append in each kind of field

- **Text inputs and textareas:** `base` is the current value. `exec-command` puts the caret at the end (`setSelectionRange(len, len)`) and runs `insertText`; input types that don't support selection (`email`, `number`) throw there and fall through to `native-setter`, which sets `base + text`. Typing starts from `base`.
- **Rich-text editors:** both rich strategies collapse the selection to the end of the editing host instead of selecting everything, then insert as today (line breaks become paragraphs). The expected text is `normalizeEditorText(before + text)`. Typing modes still don't apply.
- **Value-type inputs:** `prepareFillValue` throws `Append is not supported for input[type=<type>]` when `append` is set, before the actionability wait or any write.

### 6. Progress travels as `PageChange.partial`

`PageChange` gains `partial?: { typed: number; total: number; next: string }`. The content-script result flows back through `DrivenBrowserDriverBase` (fill methods return `FillProgress | undefined`) to `ExtensionToolCall`, whose `withPageChange` merges a returned `partial` into the page change. On the server, `normalizePageChange` keeps it, `pageChangeOutputSchema` describes it, and `formatPageChange` adds: `Typed 100 of 1000 characters. Call again with append: true and the remaining 900 characters, starting with "<next>".`

Rationale: agents already read the page-change result after every fill, so progress lands where they look. `next` gives them an exact place to resume without counting characters, which models do poorly.

### 7. Descriptions steer agents to split

Both description copies (core-server and prompt provider) get: types at most 100 characters per call at a human pace; for longer text in typing-sensitive fields, send pieces of up to 100 characters, the first without `append` and the rest with `append: true`; if a result has `partial`, send the remaining text (starting with `partial.next`) with `append: true`; `"fast"` and `"auto"` still take long text in one call when the field accepts it.

## Risks / Trade-offs

- [Long typed text takes many tool calls: 10 for 1,000 characters] → That's the intended trade for human pacing. `"auto"` still inserts long text in one call wherever the field accepts it, so only typing-only fields pay this cost.
- [An agent ignores `partial` and moves on with incomplete text] → `partial` is in both the structured result and the text summary, and the descriptions say what to do with it. `ok` stays `true` because the call did what it promises; a hard failure would hide the progress that was made.
- [Append on a field with a mask or auto-formatting yields something other than `before + text`] → Verification still accepts any non-empty change, as for replace fills; the agent re-reads the value.
- [Putting the caret at the end isn't possible on some input types] → Those fall through to `native-setter`, which appends by value.
- [Timing assertions in e2e tests] → Only lower bounds (≥ 30 ms between `keydown` events), which `setTimeout` guarantees.

## Migration Plan

Ship in the same PR as the archived `add-fill-text-typing-mode` change, before any release, so burst typing never ships. Older extensions keep working for non-append fills and reject append clearly. Rollback is a revert of this change's commits.

# Design

## Context

See proposal.md (Why) for the failure. The relevant current state:

- A fill call travels MCP tool (`server-driving-mcp-server`) → `ServerToolCallsInputPort` (`core-server`) → extension RPC → `ExtensionToolCall` (`core-extension`) → `BrowserDriverOutputPort` → `DrivenBrowserDriverBase` → content script `TabDomTools` (`extension-driven-browser-driver`). Each layer passes arguments positionally; the extension RPC server calls `fn(...args)`, so an extra trailing argument is ignored by code that doesn't declare it.
- `TabDomTools.fill` runs `withActVerify` over a strategy list chosen by target kind (`fillStrategies`). For `kind: "text"` (text-like `<input>`, `<textarea>`) the list is `human-like-typing` → `exec-command` → `native-setter`. `"value"` (date, color, range, …) and `"rich"` (contenteditable) use single-step strategies.
- `fill` captures the field's content once (`before`) and every strategy is verified with `verifyFillEffect(target, value, before)`, which also accepts any non-empty change from `before` (for masks and auto-formatting). A strategy that fails partway therefore leaves text that makes the next strategy look successful.
- Before the fill there is an actionability wait (up to `actionabilityTimeoutMs` = 5 s) and a click animation; after it, `waitUntilSettled` (up to `settleTimeoutMs` = 3 s). The whole content-script call is capped by `tabCallTimeoutMs` = 30 s.
- `typeTextHumanLike` dispatches, per character: `keydown`, `keypress`, a native-setter value update, `input`, `keyup`, then waits 30–100 ms (65 ms on average). It is not cancellable.
- `core-server` already imports shared types such as `ScrollDirection` from `@mcp-browser-kit/core-extension`.
- Tool descriptions exist in two places: `core-server/src/core/mcp-descriptions.ts` (served by the MCP server) and `driven-prompt-provider/src/content/mcp-server.ts` (used by prompt evals). Both must stay in sync.

## Goals / Non-Goals

**Goals:**
- Long values fill reliably by default, with no change for short values.
- Fields that only accept typed characters still fill in `"auto"` mode, at any length that can be typed within the budget.
- An agent can force either behavior when a site needs it.
- A fill never reports partial text as success, and never keeps modifying the field after its call has returned.

**Non-Goals:**
- Exposing `typing` on the in-extension browser agent's tools (`core-extension/src/core/browser-agent-tools.ts`). They pass no mode and get `"auto"`.
- Appending text across several tool calls.
- Trusted (real) keyboard input via the debugger API. Synthetic key events are what both today's typing and this change produce; fields that require trusted keys remain a `showHumanHint` case.
- Changing how rich-text editors or value-type inputs are filled.
- Making the delays, threshold or budget configurable per call.

## Decisions

### 1. A three-value enum, `typing: "auto" | "human" | "fast"`

Optional in the MCP input schemas, described in the schema and tool descriptions. Including `"auto"` as an explicit value makes the default visible in the schema and lets an agent state it.

Alternatives: a boolean (`humanLike: true`) can't express "decide for me" without a third state; a numeric delay leaks implementation detail into the agent's choice; a separate tool doubles the surface.

A shared `FillTyping` type lives in `core-extension/src/types/extension-tools.ts` next to `ScrollDirection`, and every layer imports it from there.

### 2. Resolve the mode in the content script

The server forwards `typing` as given (possibly `undefined`). `TabDomTools` resolves it using the value length after `prepareFillValue`.

Rationale: the content script is the only place that knows the target kind and final value, and resolving there means an older server (which never sends the argument) gets `"auto"` from a newer extension. Resolving on the server would leave that combination on today's slow behavior.

`resolveFillTyping(mode, value)` is a small pure function returning which approach to try first (`"human"` or `"fast"`), so it can be unit-tested in the package's Node vitest environment. Whether typing is also kept as a fallback depends only on whether the mode was explicit (Decision 3).

### 3. Strategy order by mode

For `kind: "text"` only:

| Mode | Strategies, in order |
|---|---|
| `human`, or `auto` with ≤ 200 characters | `human-like-typing` → `exec-command` → `native-setter` (unchanged) |
| `auto` with > 200 characters | `exec-command` → `native-setter` → `human-like-typing` |
| `fast` | `exec-command` → `native-setter` |

`"value"` and `"rich"` ignore the mode. `exec-command` (select + `insertText`) goes through the browser's editing pipeline, so React-style `onChange` handlers fire. `native-setter` remains the fallback where `execCommand` is unavailable.

Keeping the one-step strategies after typing in `human` mode preserves today's behavior for pages that ignore synthetic typing. Adding typing after them in long `auto` fills covers fields that only accept typed characters: those reject both one-step strategies, which costs two verification windows (about 0.6 s) before typing starts. Explicit `fast` never types, so an agent that asks for it gets no surprise per-key events.

### 4. Human typing paces itself in bursts against a deadline

`typeTextHumanLike` takes a deadline (`Date.now() + config.humanTypingBudgetMs`, 15 s) and types in bursts:

- Before each burst it computes how many pauses still fit: `floor(remainingMs / 65)` (the average pause). The burst size is `ceil(remainingChars / pausesLeft)`, at least 1. While time is plentiful this is 1, which is exactly today's behavior; it grows only as needed, and adapts if the page handles keys slowly.
- Every character in a burst gets the full per-character event sequence. Only the 30–100 ms pause moves to between bursts, and each pause is capped at the time remaining.
- The deadline is checked before every character. If it passes with characters left, typing throws `Typed N of M characters before the typing time budget ran out`, which becomes that strategy's failure reason.

The burst-size arithmetic is a pure helper next to `resolveFillTyping` so it can be unit-tested without a DOM.

The 15 s budget leaves room inside the 30 s call cap for up to 5 s of actionability wait, the click animation, the other strategies' 300 ms verification windows and up to 3 s of settling. Because typing stops at the deadline, it cannot outlive the call.

Alternatives: switching to a one-step insert when the budget runs out (rejected by fields that only accept typing, and the partial result passed verification); failing up front when the text looks too long (refuses fills that bursts can complete); raising `tabCallTimeoutMs` with value length (long fills would take minutes and many MCP clients time out first).

### 5. Each attempt is verified against its own starting content

`fill` re-reads the field's content at the start of each strategy and verifies that strategy against it, instead of against the content before the first strategy. Text left by a stopped or rejected attempt then counts as the new baseline, so an attempt that changes nothing is not mistaken for success. The final failure message lists every strategy's reason, including the "Typed N of M" count.

Alternative: restoring the original content after a failed attempt. That writes to the field again, which a typing-only field may also reject, and it hides how far typing got.

### 6. Auto threshold of 200 characters

`config.autoFastTypingThreshold = 200`. Up to 200 characters, typing at the normal pace takes about 13 s on average, so short fields keep per-character pauses and look exactly as they do today. Above it, the one-step insert is near-instant, and typing (now able to finish any length that fits the budget) is the fallback.

### 7. Pass the mode as a trailing optional positional argument

Every layer adds `typing?: FillTyping` as the last parameter of its fill methods, matching `scrollPage(direction, amount?)`. The server sends `args: [tabId, readablePath, value, typing]`. An older extension ignores the fourth argument; an older server sends three.

## Risks / Trade-offs

- [A site reacts to key presses (autocomplete, a `keydown`-driven counter) but accepts the one-step insert of text over 200 characters] → `auto` succeeds without those reactions. The agent can pass `typing: "human"`, and the tool description says when to.
- [Typing in bursts is less human-like for long text] → Short text is unchanged; bursts only appear when per-character pauses would not fit, and every character still gets its events.
- [A failed typing attempt leaves partial text in the field] → The failure reason says how many characters were typed, so the agent knows the field's state.
- [`execCommand` is deprecated and could be removed or blocked on some pages] → `native-setter`, and typing in `auto`, remain as fallbacks.
- [The two copies of the tool descriptions drift] → Update both in the same task; prompt evals read the provider copy.
- [Timing-based e2e tests are flaky in CI] → Assert outcomes (final value, React state, key event counts, failure reason) rather than durations, and give the long typing tests their own timeouts.

## Migration Plan

No data or config migration. The server and extension can ship in either order; the parameter is optional on both sides and no major version bump is needed. Rollback is a plain revert: removing the parameter returns to today's behavior.

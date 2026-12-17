# Proposal

## Why

`add-fill-text-typing-mode` made long human typing fit one call by typing in bursts: the pauses move between bursts of several characters. That keeps key events for every character but no longer types the way a person does. Long text should instead be typed at the normal pace, one character and one pause at a time, across several fill calls that each stay well inside the time limit.

The parameter's names also describe the wrong things. `typing: "fast"` doesn't type at all, `"fast"` names a speed rather than what happens, and `"human"` claims a realism that simulated key events don't have. Since nothing has shipped yet, they can be renamed for free.

## What Changes

- **Rename** the `typing` parameter to `method`, with values `"auto"`, `"keystrokes"` (was `"human"`) and `"insert"` (was `"fast"`). Requirement names in `text-fill` follow.
- Add an optional `append` parameter to `fillTextToElement` and `fillTextToCoordinates`. With `append: true` the text is added after the field's current content instead of replacing it. It works on text inputs, textareas and rich-text editors, and is rejected on value-type inputs (date, time, color, range, …).
- A single call sends at most **100 keystrokes**, one character at a time with a 30–100 ms pause after each (at most about 10 s). Burst typing is removed.
- When a call is given more text than it types, it types the first 100 characters and returns `ok: true` with progress: how many characters were typed, the total, and the start of the untyped text. The agent sends the rest with `append: true`. A slow page that hits the 15 s safety limit before 100 characters returns the same kind of progress.
- `"auto"` now types values of up to 100 characters (was 200). Longer values are still inserted in one step first; if the field rejects that, the first 100 characters are typed and progress is returned.
- `"insert"` behaves like the old `"fast"`: the whole value in one step, never typed, with or without `append`.
- Tool descriptions tell agents to send long text for keystroke-sensitive fields in pieces of up to 100 characters, continuing with `append: true`.
- Not breaking for current clients: both parameters are optional, and `typing` was never released. A browser whose extension predates `append` fails an append call with a clear "update the extension" reason instead of replacing the field.

## Capabilities

### New Capabilities

<!-- None. -->

### Modified Capabilities

- `text-fill`: `typing` becomes `method` (`auto` / `keystrokes` / `insert`); keystrokes write at most 100 characters per call and report progress instead of typing in bursts or failing on a slow page; `auto` types up to 100 characters; new `append` behavior and its compatibility rule.

## Impact

- **MCP tool interface** (`packages/server-driving-mcp-server`): `method` replaces `typing` and `append` is added in both fill input schemas; optional `partial` progress in the page-change output schema and its text summary.
- **Server core** (`packages/core-server`): fill input ports take `{ method, append }`; append calls use new extension RPC methods and map "procedure not found" to an "update the extension" reason; descriptions updated (both copies, with `packages/driven-prompt-provider`).
- **Extension core** (`packages/core-extension`): `FillMethod` replaces `FillTyping`; `appendTextToElement` / `appendTextToCoordinates` on `ExtensionTools`, `ExtensionToolCall` and `BrowserDriverOutputPort`; `PageChange` gains optional `partial`.
- **Extension driver** (`packages/extension-driven-browser-driver`): keystrokes go back to one character per pause with a 100-character cap and return progress; append for inputs, textareas and rich-text editors; `typingBurstSize` removed; config threshold becomes 100; internal names follow the rename (`typeKeystrokes`, `keystrokesMaxChars`, `keystrokesBudgetMs`, strategy label `keystrokes`).
- **Tests**: `fill-typing-mode.spec.ts` (renamed `fill-method.spec.ts`) reworked for the rename, the cap, progress and append; new append tests for inputs and the Quill editor; unit tests for the new helpers; prompt-evals fakes accept the new arguments.
- **Compatibility**: no major version bump; old extensions reject append calls cleanly.

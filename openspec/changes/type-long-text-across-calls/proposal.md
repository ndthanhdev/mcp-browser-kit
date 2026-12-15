# Proposal

## Why

`add-fill-text-typing-mode` made long human typing fit one call by typing in bursts: the pauses move between bursts of several characters. That keeps key events for every character but no longer types the way a person does. Long text should instead be typed at the normal pace, one character and one pause at a time, across several fill calls that each stay well inside the time limit.

## What Changes

- Add an optional `append` parameter to `fillTextToElement` and `fillTextToCoordinates`. With `append: true` the text is added after the field's current content instead of replacing it. It works on text inputs, textareas and rich-text editors, and is rejected on value-type inputs (date, time, color, range, …).
- A single call types at most **100 characters**, one at a time with a 30–100 ms pause after each (at most about 10 s). Burst typing is removed.
- When a call is given more text than it types, it types the first 100 characters and returns `ok: true` with progress: how many characters were typed, the total, and the start of the untyped text. The agent sends the rest with `append: true`. A slow page that hits the 15 s safety limit before 100 characters returns the same kind of progress.
- `"auto"` now types values of up to 100 characters (was 200). Longer values are still inserted in one step first; if the field rejects that, the first 100 characters are typed and progress is returned.
- `"fast"` is unchanged: the whole value in one step, never typed, with or without `append`.
- Tool descriptions tell agents to send long text for typing-sensitive fields in pieces of up to 100 characters, continuing with `append: true`.
- Not breaking for current clients: both parameters are optional. A browser whose extension predates `append` fails an append call with a clear "update the extension" reason instead of replacing the field.

## Capabilities

### New Capabilities

<!-- None. -->

### Modified Capabilities

- `text-fill`: human typing writes at most 100 characters per call and reports progress instead of typing in bursts or failing on a slow page; `auto` types up to 100 characters; new `append` behavior and its compatibility rule.

## Impact

- **MCP tool interface** (`packages/server-driving-mcp-server`): `append` in both fill input schemas; optional `partial` progress in the page-change output schema and its text summary.
- **Server core** (`packages/core-server`): fill input ports take `append`; append calls use new extension RPC methods and map "procedure not found" to an "update the extension" reason; descriptions updated (both copies, with `packages/driven-prompt-provider`).
- **Extension core** (`packages/core-extension`): `appendTextToElement` / `appendTextToCoordinates` on `ExtensionTools`, `ExtensionToolCall` and `BrowserDriverOutputPort`; `PageChange` gains optional `partial`.
- **Extension driver** (`packages/extension-driven-browser-driver`): typing goes back to one character per pause with a 100-character cap and returns progress; append for inputs, textareas and rich-text editors; `typingBurstSize` removed; config threshold becomes 100.
- **Tests**: `fill-typing-mode.spec.ts` reworked for the cap, progress and append; new append tests for inputs and the Quill editor; unit tests for the new helpers; prompt-evals fakes accept the new arguments.
- **Compatibility**: no major version bump; old extensions reject append calls cleanly.

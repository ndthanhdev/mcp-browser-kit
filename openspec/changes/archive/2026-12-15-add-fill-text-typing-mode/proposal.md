# Proposal

## Why

`fillTextToElement` and `fillTextToCoordinates` fail on long text in `<input>` and `<textarea>` fields. Their first strategy types one character at a time with a 30–100 ms pause after each, so anything over roughly 300–450 characters runs past the 30 s tab-call timeout and the whole call fails before the faster strategies get a chance. The typing loop is not cancelled when the call times out, so the field keeps filling after the agent has been told the fill failed, and a retry can leave doubled or garbled text.

## What Changes

- Add an optional `typing` parameter to the `fillTextToElement` and `fillTextToCoordinates` MCP tools, with the values `"auto"` (default), `"human"` and `"fast"`.
  - `"human"`: type one character at a time with keyboard events, as today.
  - `"fast"`: insert the whole value in one step, without per-character keyboard events.
  - `"auto"`: type short values (200 characters or fewer). For longer values, insert in one step first, and fall back to typing if the field rejects the insert, as fields that only accept typing do.
- When the parameter is omitted, behavior becomes `"auto"`. Short values behave exactly as today; long values no longer time out.
- Human typing paces itself to finish within a time budget that fits inside the tab-call timeout. Short text keeps a pause after every character; longer text is typed in bursts, with every character still getting its own keyboard events and only the pauses moving between bursts. If a slow page still can't be typed within the budget, typing stops and the call fails with a reason that says how many characters were typed. It never reports partial text as success, and never keeps typing after the call returns.
- The typing mode applies only to `<input>` text-like fields and `<textarea>`. Rich-text editors and value-type inputs (date, time, color, range, …) already fill in one step and ignore it.
- Update both tool descriptions so agents know when to choose `"human"` or `"fast"`.
- Not breaking: the parameter is optional, an older extension ignores it, and an older server never sends it.

## Capabilities

### New Capabilities

- `text-fill`: How the fill tools write text into input, textarea and rich-text targets, including the typing mode an agent can choose and how long values are handled.

### Modified Capabilities

<!-- None: openspec/specs/ has no existing capabilities. -->

## Impact

- **MCP tool interface** (`packages/server-driving-mcp-server`): input schemas `readableElementTextInputSchema` and `coordinateTextInputSchema` gain an optional `typing` field; `interaction-tools.ts` passes it through.
- **Server core** (`packages/core-server`): `ServerToolCallsInputPort` method signatures and argument types for both fill tools; `server-tool-calls.ts` forwards `typing` over the extension RPC; tool descriptions in `core/mcp-descriptions.ts`.
- **Prompt copy** (`packages/driven-prompt-provider/src/content/mcp-server.ts`): the duplicate tool descriptions used by prompt evals.
- **Extension core** (`packages/core-extension`): `ExtensionTools`, `ExtensionToolCall` and the `BrowserDriverOutputPort` fill methods take an optional typing mode.
- **Extension driver** (`packages/extension-driven-browser-driver`): `driven-browser-driver-base.ts` forwards the mode; `tab-dom-tools.ts` orders the fill strategies by mode and length and checks each attempt against the field's content when that attempt started; `dom-tools.ts` typing paces itself in bursts against a deadline; `config.ts` gains the length threshold and typing budget.
- **Tests**: new e2e coverage in `apps/ext-e2e` for long text and each mode, using a new typing-only test page in `apps/ext-e2e-test-app`; `apps/prompt-evals` fake tools accept the new argument.
- **Compatibility**: no protocol version bump needed; mixed server/extension versions keep working.

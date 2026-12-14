# Proposal

## Why

`fillTextToElement` and `fillTextToCoordinates` fail on long text in `<input>` and `<textarea>` fields. Their first strategy types one character at a time with a 30–100 ms pause after each, so anything over roughly 300–450 characters runs past the 30 s tab-call timeout and the whole call fails before the faster strategies get a chance. The typing loop is not cancelled when the call times out, so the field keeps filling after the agent has been told the fill failed, and a retry can leave doubled or garbled text.

## What Changes

- Add an optional `typing` parameter to the `fillTextToElement` and `fillTextToCoordinates` MCP tools, with the values `"auto"` (default), `"human"` and `"fast"`.
  - `"human"`: type one character at a time with keyboard events, as today.
  - `"fast"`: insert the whole value in one step, without per-character keyboard events.
  - `"auto"`: `"human"` for short values, `"fast"` for long values (over 200 characters).
- When the parameter is omitted, behavior becomes `"auto"`. Short values behave exactly as today; long values no longer time out.
- Human typing gets a time budget that fits inside the tab-call timeout. If the budget runs out, typing stops and the rest of the value is inserted in one step, so the call finishes with the full value instead of failing and typing on in the background.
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
- **Extension driver** (`packages/extension-driven-browser-driver`): `driven-browser-driver-base.ts` forwards the mode; `tab-dom-tools.ts` picks the strategy list by mode and length; `dom-tools.ts` typing gets a time budget; `config.ts` gains the length threshold and typing budget.
- **Tests**: new e2e coverage in `apps/ext-e2e` for long text and each mode; `apps/prompt-evals` fake tools accept the new argument.
- **Compatibility**: no protocol version bump needed; mixed server/extension versions keep working.

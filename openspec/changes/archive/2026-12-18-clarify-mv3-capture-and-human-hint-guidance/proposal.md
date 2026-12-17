# Proposal

## Why

Recent full MCP prompt eval runs against `bifrost/local` uncovered three non-fill failures: agents repeatedly called `captureTab` on MV3 tabs when asked for a screenshot (failing 2/2 runs), omitted the required `readablePath` target when calling `showHumanHint` on a CAPTCHA checkbox, and escalated from a successful `clickOnElement` to `captureTab` + `invokeJsFn` when re-reading the static fake browser fixture showed no change. The `captureTab` and `showHumanHint` descriptions leave those constraints buried or incomplete, and `FakeMcpBrowser` neither validates `showHumanHint` targets nor reflects completed clicks on subsequent reads.

## What Changes

- Update `captureTab`'s opening line to state up front that screenshots are MV2-only and blocked on MV3 (never call on `manifestVersion: 3`; tell the user screenshots require MV2), and clarify the `MV3 blocked` line in the server instructions to say not to call blocked tools on MV3 and to inform the user instead.
- Update `showHumanHint`'s `Requires:` line and `readablePath` schema description to state explicitly that a target (`readablePath` preferred, or `x` and `y`) is required alongside `browserId`, `windowId`, `tabId`, `action`, and `message`, and mirror the description changes in `driven-prompt-provider`.
- Update `FakeMcpBrowser` in `apps/prompt-evals` to:
  - Validate `showHumanHint` parameters using the same target and fill-value rules as the real server (`provide readablePath or x and y`, `not both`, `fill action requires value`).
  - Persist the completed-action status element (or report navigation for link clicks) so re-reading elements after a click reflects the completed action instead of looking like a no-op.
- No runtime tool behavior, parameter types, or result schemas change. Not breaking.

## Capabilities

### New Capabilities

- `mcp-tool-guidance`: Requirements on MCP server instructions and tool descriptions that tell agents how to respect manifest-version restrictions (`captureTab` on MV3) and provide required tool targets (`showHumanHint`).

### Modified Capabilities

<!-- None. -->

## Impact

- **Server descriptions** (`packages/core-server/src/core/mcp-descriptions.ts`) and their prompt-eval copy (`packages/driven-prompt-provider/src/content/mcp-server.ts`): `serverInstructions`, `captureTabInstruction`, and `showHumanHintInstruction`. Both copies stay identical.
- **MCP input schemas** (`packages/server-driving-mcp-server/src/utils/tool-schemas.ts`): `showHumanHintInputSchema.readablePath` description.
- **Prompt eval harness** (`apps/prompt-evals/src/fake-mcp-browser.ts`): `showHumanHint` target validation matching `validateShowHumanHintParams`, and post-action state reflection for `clickOnElement`.

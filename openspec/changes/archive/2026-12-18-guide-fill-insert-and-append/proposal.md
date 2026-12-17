# Proposal

## Why

Prompt evals on the fill tools show agents miss the two options that need judgment. Asked to add a sentence to a draft, the model resent the whole field instead of using `append: true`. Asked to paste a stack trace into an editor that auto-indents typed lines, it left `method` out, so `auto` typed the text key by key. The descriptions say what `insert` and `append` do but not when to choose them, and the wording around them points the other way: both fill tools open with "Replace the text of…", the `append` schema field mentions only continuing long text, and the server instructions say rich-text fills replace the whole content.

## What Changes

- The `"insert"` method's description says when to use it: when typing would change the text, for example in code editors that auto-indent lines or auto-close brackets and quotes. `"keystrokes"` keeps its "when the page reacts to individual key presses" guidance.
- The `append` description leads with adding to existing content: send only the new text with `append: true` instead of resending the whole field. Continuing a partial fill stays as the second use.
- Both fill tool descriptions open with replacing or adding ("Replace the text of …, or add to it with append: true"), and the server instructions' rich-text line mentions `append`.
- The `method` and `append` input schema descriptions get the same guidance in short form.
- Prompt evals gain five MCP cases on the fill options: continuing after partial progress, appending instead of retyping, replacing instead of appending, choosing keystrokes, and choosing insert. The fake browser follows the extension's fill rules and records each field's final content, so cases grade the result, not exact arguments.
- No tool behavior, parameter or result changes. Not breaking.

## Capabilities

### New Capabilities

<!-- None. -->

### Modified Capabilities

- `text-fill`: new requirement that the fill tool descriptions tell agents when to use each input method and when to append.

## Impact

- **Server descriptions** (`packages/core-server/src/core/mcp-descriptions.ts`) and their copy used by prompt evals (`packages/driven-prompt-provider/src/content/mcp-server.ts`): `FILL_METHOD`, `FILL_APPEND`, the first line of both fill tool descriptions, and the rich-text line of the server instructions. The two copies stay identical.
- **MCP input schemas** (`packages/server-driving-mcp-server/src/utils/tool-schemas.ts`): `fillMethodSchema` and `fillAppendSchema` descriptions.
- **Prompt evals** (`apps/prompt-evals`): issue-tracker tab and `issue` elements fixture, a fill model and field tracking in `FakeMcpBrowser`, a `fieldValue` assertion, field contents in the MCP provider's metadata, and five cases in `mcp/tests/interaction.yaml`.
- **Not covered**: the in-extension browser agent's fill tools (`packages/core-extension/src/core/browser-agent-tools.ts`), which don't expose `method` or `append`. That's a separate change.

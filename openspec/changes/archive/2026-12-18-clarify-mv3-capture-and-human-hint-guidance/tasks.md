# Tasks

## 1. MCP descriptions and input schema

- [x] 1.1 Update `captureTabInstruction`, `showHumanHintInstruction`, and the `MV3 blocked` line of `serverInstructions` in `packages/core-server/src/core/mcp-descriptions.ts` per design.md Decisions 1–2. Verify with `moon run server:build` and inspect the bundled wording.
- [x] 1.2 Mirror 1.1 identically in `packages/driven-prompt-provider/src/content/mcp-server.ts`. Verify that the updated `serverInstructions`, `captureTab`, and `showHumanHint` strings match `core-server`.
- [x] 1.3 Update `showHumanHintInputSchema.readablePath` description in `packages/server-driving-mcp-server/src/utils/tool-schemas.ts` per design.md Decision 2. Verify with `moon run server:build`.

## 2. FakeMcpBrowser alignment

- [x] 2.1 In `apps/prompt-evals/src/fake-mcp-browser.ts`, validate `showHumanHint` parameters (matching `validateShowHumanHintParams`) and record completed click/enter actions so subsequent `getReadableElements` reads include `["f1:e90", "status", "Action completed"]` per design.md Decision 3. Verify with `node ./node_modules/.bin/tsc --build apps/prompt-evals` and `moon run scripts:biome-check`.

## 3. Verification

- [x] 3.1 Run `moon run prompt-evals:eval-mcp` and `moon run prompt-evals:eval-agent`; confirm all three targeted cases (`does not screenshot an MV3 tab`, `hands a CAPTCHA to the human`, `prefers element tools over coordinates on MV2`) pass and both suites stay at or above CI's 90% threshold.
  - `eval-mcp` (`bifrost/local`, `eval-kCr-2026-12-17T21:16:41`): 30/30 (100%, all three targeted cases passed).
  - `eval-agent` (`bifrost/local`, `eval-zwr-2026-12-17T21:21:25`): 12/12 (100%, 1m 10s, down from 3m 6s after fake-browser `openTab`/`hitEnter` state updates).
  - Follow-up spot check (`eval-WnV-2026-12-17T21:22:56`) on `toggles a checkbox` and `opens a URL in the existing window`: 2/2 passed in 9s total.
- [x] 3.2 Run `moon run scripts:biome-check` and `CI=true moon check core-server driven-prompt-provider server-driving-mcp-server server prompt-evals`; both pass.

## Workflow follow-up

- Archive this change with `openspec-archive-change` (creating `openspec/specs/mcp-tool-guidance/spec.md`), confirm `moon run scripts:openspec-validate` passes, commit, and push.

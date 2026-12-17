# Tasks

## 1. Prompt evals for the fill options

- [x] 1.1 Land the eval harness per design.md Decision 5, in `apps/prompt-evals`: the issue-tracker tab and `issue` fixture with a typing-only description in `src/fixtures.ts`; the fill model and field tracking in `src/fake-mcp-browser.ts`; the `fieldValue` assertion and `FieldState` in `src/assertions.ts`; `fields` in the MCP provider's metadata. Verify with `yarn tsc --build apps/prompt-evals` and `moon run scripts:biome-check`, and by playing scripted good and bad call sequences through `FakeMcpBrowser`: each case passes the correct sequences and fails the mistake it targets.
- [x] 1.2 Add the five fill cases to `apps/prompt-evals/mcp/tests/interaction.yaml`: replace, append, long text across calls, keystrokes and insert. Verify with `promptfoo validate --config mcp/promptfooconfig.yaml` from `apps/prompt-evals`.
- [x] 1.3 Baseline before any description change: run `moon run server:build`, then from `apps/prompt-evals`, with `.env` loaded, run `promptfoo eval --config mcp/promptfooconfig.yaml --filter-pattern "replaces a field's text|appends to a field|sends the rest of a long text|types long text as keystrokes|inserts text in one step" --repeat 3`. Record the pass count per case in this task.
  - Baseline (`bifrost/small`, 3 runs each, 12/15): replace 3/3, append 2/3, long text 1/3, keystrokes 3/3, insert 3/3. Both long-text failures hit `maxSteps: 6` after detours: one resent the full text twice despite the partial result, the other tried `insert` (rejected) and then only read elements. The append failure resent the whole draft. Insert failed once in the earlier single full run, so these counts are noisy.
- [x] 1.4 Give the long-text case a larger step budget per design.md Decision 7: the MCP provider (`apps/prompt-evals/src/mcp-provider.ts`) uses a `maxSteps` test var when set, and the long-text case sets `maxSteps: 10`. Verify with `yarn tsc --build apps/prompt-evals`, `promptfoo validate --config mcp/promptfooconfig.yaml`, and `moon run scripts:biome-check`.

## 2. Descriptions

- [x] 2.1 In `packages/core-server/src/core/mcp-descriptions.ts`, apply design.md Decisions 1–2: the `"insert"` clause in `FILL_METHOD`, the "send only the new text" sentence in `FILL_APPEND`, the lead lines of both fill tool descriptions, and the rich-text line of the server instructions. Verify with `moon run server:build`, then a stdio `tools/list` showing the new wording on both fill tools.
- [x] 2.2 Mirror 2.1 in `packages/driven-prompt-provider/src/content/mcp-server.ts`. Verify that `FILL_METHOD`, `FILL_APPEND`, both lead lines and the rich-text line match the core-server copy under `diff`.
- [x] 2.3 In `packages/server-driving-mcp-server/src/utils/tool-schemas.ts`, update the `fillMethodSchema` and `fillAppendSchema` descriptions per Decision 3. Verify with `moon run server:build` and a stdio `tools/list` showing both on `fillTextToElement` and `fillTextToCoordinates`.

## 3. Verification

- [x] 3.1 Rerun the five fill cases exactly as in 1.3 and record the pass count per case next to the baseline.
  - After (`bifrost/small`, 3 runs each, 8/15): replace 3/3, append 3/3, long text 0/3, keystrokes 2/3, insert 0/3. Inconclusive: every insert and keystrokes failure left `method` out. Long text: one run did everything right but read 5 times (max 4), one tried `insert` and ran out of steps, one rewrote the report from the old description. `bifrost/small` is a gateway alias, at this point routed to a Q2_K-quantized DeepSeek V4.1 Flash; which backend served the baseline is unknown. Replaced by the pinned-model comparison in 3.2–3.3 (design.md Decision 6).
- [x] 3.2 Pinned-model baseline: `git stash push` the three description files (`packages/core-server/src/core/mcp-descriptions.ts`, `packages/driven-prompt-provider/src/content/mcp-server.ts`, `packages/server-driving-mcp-server/src/utils/tool-schemas.ts`), `moon run server:build`, then run the 1.3 command with `--repeat 5` and `PROMPT_EVALS_LLM_MODEL` set to the pinned id from Decision 6. Record the pass count per case. Then `git stash pop`, rebuild, and verify the stdio `tools/list` shows the new wording again.
  - Attempt 1: 25/25 errors, no model responses (HTTP request failures, then 404); the Magnitude instance reports `model_instance_stopped`. Not a measurement; rerun once the instance is up.
  - Switched `.env` to `bifrost/local`: full MCP baseline with descriptions stashed (`eval-MJh-2026-12-17T20:31:29`) passed 29/30 (96.7%) with 5/5 on the fill cases (long-text detoured through a rejected `insert`, 8 steps); popped stash, rebuilt server, and verified the new wording in the bundle.
- [x] 3.3 Pinned-model after: run the same command as 3.2 on the new wording and record the pass count per case next to 3.2. Accept per design.md Decision 6: more passes overall than 3.2, and append and insert no worse.
  - After (`bifrost/local`, `--repeat 5`, `--no-cache`, `eval-rzj-2026-12-17T20:44:22`, 25/25 = 100%, 0 unstable): replace 5/5, append 5/5, long text 5/5, keystrokes 5/5, insert 5/5.
- [x] 3.4 Run `moon run prompt-evals:eval-mcp` and `moon run prompt-evals:eval-agent` with the `.env` model; both pass rates are at or above CI's 90% threshold.
  - `eval-mcp` (`bifrost/local`, `eval-X5f-2026-12-17T20:55:51`): 27/30 (90.0%, all 5 fill cases passed).
  - `eval-agent` (`bifrost/local`, `eval-DIv-2026-12-17T21:01:06`): 12/12 (100%).
- [x] 3.5 Run `moon run scripts:biome-check` and `CI=true moon check core-server driven-prompt-provider server-driving-mcp-server server prompt-evals`; both pass.

## Workflow follow-up

- Archive this change with `openspec-archive-change` in the same PR, syncing the two new requirements into `openspec/specs/text-fill/spec.md`; then `moon run scripts:openspec-validate` passes.
- The browser agent's fill tools (`packages/core-extension/src/core/browser-agent-tools.ts`) still lack `method` and `append`; that needs its own change.

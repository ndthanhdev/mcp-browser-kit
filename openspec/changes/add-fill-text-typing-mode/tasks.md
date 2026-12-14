# Tasks

## 1. Shared type and extension ports

- [ ] 1.1 Add `export type FillTyping = "auto" | "human" | "fast";` next to `ScrollDirection` in `packages/core-extension/src/types/extension-tools.ts`, and add a trailing `typing?: FillTyping` parameter to `ExtensionTools.fillTextToCoordinates` and `fillTextToElement` in the same file. Verify the type is exported from `@mcp-browser-kit/core-extension` (core-server's import compiles in 3.1).
- [ ] 1.2 Add a trailing `typing?: FillTyping` parameter to `BrowserDriverOutputPort.fillTextToCoordinates` and `fillTextToElementByReadablePath` (`packages/core-extension/src/output-ports/browser-driver.ts`), and forward it from `ExtensionToolCall.fillTextToCoordinates` and `fillTextToElement` (`packages/core-extension/src/core/extension-tool-call.ts`). Leave `browser-agent-tools.ts` unchanged (it passes no mode). Verify with `moon run m3:tsup-tsc` once group 2 lands.

## 2. Content-script fill behavior

- [ ] 2.1 Add `autoFastTypingThreshold: 200` and `humanTypingBudgetMs: 15_000`, each with a doc comment explaining the value, to `packages/extension-driven-browser-driver/src/config.ts`. Verify by reading the config and checking the comments match design.md Decisions 4 and 5.
- [ ] 2.2 Add a pure `resolveFillTyping(mode: FillTyping | undefined, value: string): "human" | "fast"` helper in `packages/extension-driven-browser-driver/src/utils/` (no DOM access), with `*.test.ts` covering: `undefined` and `"auto"` with 0, 200 and 201 characters, and explicit `"human"`/`"fast"` with short and long values. Verify with `moon run extension-driven-browser-driver:vitest-test`.
- [ ] 2.3 Give `typeTextHumanLike` (`src/utils/dom-tools.ts`) a deadline parameter: once it passes, stop the loop, set the full value through the native setter, dispatch `input`, then `change`. Verify by reading the code: no `await` after the deadline check can extend past it, and the final events match the loop's normal finish.
- [ ] 2.4 In `src/services/tab-dom-tools.ts`, make `fillStrategies` take the resolved mode: for `kind: "text"`, human → `human-like-typing`, `exec-command`, `native-setter` (pass `Date.now() + config.humanTypingBudgetMs` as the deadline); fast → `exec-command`, `native-setter`. `"value"` and `"rich"` ignore the mode. Add `typing?: FillTyping` to `fillTextToElementByReadablePath` and `fillTextToCoordinates`, resolve it after `prepareFillValue`, and include the resolved mode in the existing info log. Verify with `moon run m3:tsup-tsc m2:tsup-tsc`.
- [ ] 2.5 Forward `typing` as the last RPC argument from `fillTextToCoordinates` and `fillTextToElementByReadablePath` in `src/services/driven-browser-driver-base.ts`. Verify with `moon run m3:build m2:build ext-wxt:build`.

## 3. Server core

- [ ] 3.1 Add `typing?: FillTyping` (imported from `@mcp-browser-kit/core-extension`) to both fill methods and their argument types in `packages/core-server/src/input-ports/server-tool-calls.ts`. In `packages/core-server/src/core/server-tool-calls.ts`, append `typing` to the RPC `args` of both fill calls and log it with the existing info message. Verify with `moon run server:tsup-tsc`.
- [ ] 3.2 Update `fillTextToReadableElementInstruction` and `fillTextToViewableElementInstruction` in `packages/core-server/src/core/mcp-descriptions.ts`: document `typing` (omitted/`"auto"`: per-character typing up to 200 characters, one-step insert above; `"human"`: when the site reacts to individual key presses, e.g. autocomplete or character counters, noting very long text is only partly typed; `"fast"`: long text or when key events don't matter) and list it under "Requires" as optional. Apply the same wording to `fillTextToElement` and `fillTextToCoordinates` in `packages/driven-prompt-provider/src/content/mcp-server.ts`. Verify the two copies match with `diff` on the extracted strings.

## 4. MCP tool interface and end-to-end coverage

- [ ] 4.1 Add `typing: z.enum(["auto", "human", "fast"]).optional().describe(...)` to `coordinateTextInputSchema` and `readableElementTextInputSchema` in `packages/server-driving-mcp-server/src/utils/tool-schemas.ts`, checked against `FillTyping` with `satisfies`, and pass `typing` through in `registerFillTextToCoordinates` and `registerFillTextToElement` (`src/services/interaction-tools.ts`). Verify with `moon run server:build`, then `moon run server:mcp-inspector` shows `typing` with the three values on both tools.
- [ ] 4.2 Accept and record the optional `typing` argument in `fillTextToElement` and `fillTextToCoordinates` of `apps/prompt-evals/src/fake-extension-tools.ts`. Verify with `yarn tsc --build apps/prompt-evals`.
- [ ] 4.3 Add `apps/ext-e2e/src/tests/fill-typing-mode.spec.ts` on the form-test page's message textarea, counting `keydown` events with a listener attached through `page.evaluate`, covering: omitted mode with 50 characters (one `keydown` per character); omitted mode with 1,000 characters (`ok: true`, value and `form-state` React state match, fewer key events than characters); `"fast"` with 10,000 characters (value and React state match); `"human"` with `"hello"` (exactly 5 `keydown` events); `"human"` with 2,000 characters (`ok: true`, full value, value unchanged 2 s after the call returns; raise this test's timeout to 60 s); invalid `typing: "slow"` on `fillTextToCoordinates` (call rejected, field unchanged). Verify with `moon run ext-e2e:playwright-test -- fill-typing-mode`.
- [ ] 4.4 Extend `apps/ext-e2e/src/tests/rich-input-tools.spec.ts`: fill the Quill editor and a date input with `typing: "human"` and assert the same results as the existing tests without it. Verify with `moon run ext-e2e:playwright-test -- rich-input-tools`.

## 5. Integration

- [ ] 5.1 Run the existing fill tests to confirm short-value behavior is unchanged: `moon run ext-e2e:playwright-test -- form-tools iframe-tools concurrent-tool-calls auto-wait readable-element-values` passes.
- [ ] 5.2 Run `moon check --all` and `moon run scripts:biome-check`, and confirm both pass.

## Workflow follow-up

- Get this plan reviewed, then implement with the `openspec-apply-change` skill.
- Archive the change with `openspec-archive-change` in the same PR; `moon run scripts:openspec-validate` fails while it is unarchived.
- Make sure the PR's CI (`.github/workflows/pr-updated.yml`) passes.

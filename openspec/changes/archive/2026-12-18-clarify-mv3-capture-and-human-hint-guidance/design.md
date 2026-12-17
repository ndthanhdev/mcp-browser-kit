# Design

## Context

See proposal.md (Why). Current state:

- `packages/core-server/src/core/mcp-descriptions.ts` builds the MCP server instructions and tool descriptions registered by `apps/server`; `packages/driven-prompt-provider/src/content/mcp-server.ts` holds an identical copy whose `instructions` are passed as the system prompt in MCP prompt evals.
- `packages/server-driving-mcp-server/src/utils/tool-schemas.ts` defines `showHumanHintInputSchema`, where `readablePath`, `x`, and `y` are individually optional because the server accepts either `readablePath` or `x` + `y` (validated at runtime by `validateShowHumanHintParams` in `packages/core-server/src/utils/build-human-message.ts`).
- `apps/prompt-evals/src/fake-mcp-browser.ts` simulates browser responses for MCP prompt evals:
  - `showHumanHint` currently skips target/value validation and returns success even when neither `readablePath` nor `x` + `y` is passed.
  - `clickOnElement` returns `ACTION_DONE` mentioning `+ ["f1:e90", "status", "Action completed"]`, but subsequent `getReadableElements` calls return the original static fixture without that element, causing models that verify clicks to think the click was ignored and escalate to `captureTab` + `invokeJsFn`.

## Goals / Non-Goals

**Goals:**
- Make MV3 unavailability unmistakable on `captureTab` and in `serverInstructions` so agents refuse MV3 screenshots cleanly without calling `captureTab`.
- Make `showHumanHint`'s required target unmistakable in both its `Requires:` line and input schema so agents pass `readablePath` on the first call.
- Align `FakeMcpBrowser` with the real server's `showHumanHint` validation and ensure completed clicks are visible on subsequent `getReadableElements` reads.

**Non-Goals:**
- Changing runtime MCP tool behavior, Zod validation structure (which must remain JSON-Schema-friendly without `oneOf` union issues across clients), or browser extension code.
- Adding new eval test cases beyond verifying the existing 30 MCP and 12 agent cases.

## Decisions

### 1. Lead `captureTab` with the MV2-only / MV3-blocked rule

Change the first line of `captureTabInstruction` from:
`Screenshot a tab.`
to:
`Screenshot a tab (MV2 only — blocked on manifestVersion 3; never call on MV3, tell the user screenshots require MV2).`

And update the `MV3 blocked` line in `serverInstructions` from:
`- MV3 blocked: captureTab, invokeJsFn. Coordinate tools run on MV3, but without captureTab there is no reliable source for x/y — use element tools`
to:
`- MV3 blocked: captureTab, invokeJsFn — never call them on manifestVersion 3; if the user asks for a screenshot or page JS on MV3, tell them it requires MV2. Coordinate tools run on MV3, but without captureTab there is no reliable source for x/y — use element tools`

Rationale: Models scan the opening sentence of a tool description when matching an explicit user request ("Take a screenshot..."). Putting the MV3 prohibition in the lead line and naming the refusal action ("tell the user...") prevents exploratory calls to `captureTab`.

Alternative: Removing `captureTab` from the tool list dynamically per browser. Out of scope because one MCP server can connect to both MV2 and MV3 browsers simultaneously.

### 2. Name the target in `showHumanHint`'s `Requires:` line and schema

Update `showHumanHintInstruction`'s `Requires:` line from:
`Requires: browserId, windowId, tabId, action (click | fill | hit-enter), message.`
to:
`Requires: browserId, windowId, tabId, action (click | fill | hit-enter), message, and a target (readablePath preferred, or x and y).`

Update `showHumanHintInputSchema.readablePath` description in `tool-schemas.ts` from:
`Stable element id from readable-elements (e.g. f1:e1a); provide this OR x+y, not both`
to:
`Required target (unless x and y are provided): stable element id from readable-elements (e.g. f1:e1a); provide readablePath OR x+y, not both`

Keep both copies (`core-server` and `driven-prompt-provider`) identical.

### 3. Align `FakeMcpBrowser` with real server validation and post-click reads

In `apps/prompt-evals/src/fake-mcp-browser.ts`:
- For `showHumanHint`, run the same validation checks as `validateShowHumanHintParams`:
  - `action === "fill"` without non-empty `value` → `fail("fill action requires value")`
  - both `readablePath` and `x`/`y` → `fail("provide readablePath or x and y, not both")`
  - neither `readablePath` nor `x`/`y` → `fail("provide readablePath or x and y")`
- Track link clicks (`clickOnElement` on a `role === "link"` element) in `navigatedTabs`: return the server's navigation message (`Done. Navigated to <url> — read readable-elements for the new page.`) and serve a new-page snapshot (`[["f1:e1", "heading", "<link text>"]]`) on follow-up reads so the model sees that the link navigated.
- Track checkbox/radio clicks (`role === "checkbox" | "radio"`) in `checked` and return the before/after element diff so follow-up reads show `"checked"`.
- Track newly opened tabs (`openTab`) in `openedTabs` in both `FakeMcpBrowser` and `FakeExtensionTools`, and return `changed: true, added: 1` for `hitEnterOnElement` in `FakeExtensionTools`, so models verifying those actions don't loop on unchanged fixtures.
- Track other non-fill page-modifying actions (`clickOnElement` on non-links, `clickOnCoordinates`, `hitEnterOnElement`, `hitEnterOnCoordinates`) in `completedActions` keyed by `tabId`. When `records(input)` builds the readable elements for that tab, append `["f1:e90", "status", "Action completed"]` so a re-read matches the `ACTION_DONE` diff instead of contradicting it.

Rationale: Keeps `FakeMcpBrowser` simple and general across all fixtures while ensuring a conscientious model that verifies a click via `getReadableElements` sees the exact element announced by `ACTION_DONE`.

## Risks / Trade-offs

- [Stronger MV3 warning on `captureTab` might deter MV2 screenshots] → The existing `screenshots an MV2 tab` case verifies MV2 `captureTab` still succeeds.
- [Appending `f1:e90` status record after clicks could affect multi-step fill tests that click Save then re-read] → The `fieldValue` assertion inspects `browser.fields`, not `f1:e90`, and existing field records remain intact; all 5 fill cases will be verified in the full MCP eval.

## Migration Plan

Description and eval-harness changes only; shipped on the next server build. Rollback is a revert.

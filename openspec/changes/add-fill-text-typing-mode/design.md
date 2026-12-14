# Design

## Context

See proposal.md (Why) for the failure. The relevant current state:

- A fill call travels MCP tool (`server-driving-mcp-server`) → `ServerToolCallsInputPort` (`core-server`) → extension RPC → `ExtensionToolCall` (`core-extension`) → `BrowserDriverOutputPort` → `DrivenBrowserDriverBase` → content script `TabDomTools` (`extension-driven-browser-driver`). Each layer passes arguments positionally; the extension RPC server calls `fn(...args)`, so an extra trailing argument is ignored by code that doesn't declare it.
- `TabDomTools.fill` runs `withActVerify` over a strategy list chosen by target kind (`fillStrategies`). For `kind: "text"` (text-like `<input>`, `<textarea>`) the list is `human-like-typing` → `exec-command` → `native-setter`. `"value"` (date, color, range, …) and `"rich"` (contenteditable) use single-step strategies.
- Before the fill there is an actionability wait (up to `actionabilityTimeoutMs` = 5 s) and a click animation; after it, `waitUntilSettled` (up to `settleTimeoutMs` = 3 s). The whole content-script call is capped by `tabCallTimeoutMs` = 30 s.
- `typeTextHumanLike` waits 30–100 ms per character and is not cancellable.
- `core-server` already imports shared types such as `ScrollDirection` from `@mcp-browser-kit/core-extension`.
- Tool descriptions exist in two places: `core-server/src/core/mcp-descriptions.ts` (served by the MCP server) and `driven-prompt-provider/src/content/mcp-server.ts` (used by prompt evals). Both must stay in sync.

## Goals / Non-Goals

**Goals:**
- Long values fill reliably by default, with no change for short values.
- An agent can force either behavior when a site needs it.
- A fill never keeps modifying the field after its call has returned.

**Non-Goals:**
- Exposing `typing` on the in-extension browser agent's tools (`core-extension/src/core/browser-agent-tools.ts`). They pass no mode and get `"auto"`.
- Appending text or filling in chunks.
- Changing how rich-text editors or value-type inputs are filled.
- Making the delays, threshold or budget configurable per call.

## Decisions

### 1. A three-value enum, `typing: "auto" | "human" | "fast"`

Optional in the MCP input schemas, described in the schema and tool descriptions. Including `"auto"` as an explicit value makes the default visible in the schema and lets an agent state it.

Alternatives: a boolean (`humanLike: true`) can't express "decide for me" without a third state; a numeric delay leaks implementation detail into the agent's choice; a separate tool doubles the surface.

A shared `FillTyping` type lives in `core-extension/src/types/extension-tools.ts` next to `ScrollDirection`, and every layer imports it from there.

### 2. Resolve the mode in the content script

The server forwards `typing` as given (possibly `undefined`). `TabDomTools` resolves `undefined`/`"auto"` to human or fast using the value length after `prepareFillValue`.

Rationale: the content script is the only place that knows the target kind and final value, and resolving there means an older server (which never sends the argument) gets `"auto"` from a newer extension. Resolving on the server would leave that combination on today's slow behavior.

The resolution is a small pure function (`resolveFillTyping(mode, value)`) so it can be unit-tested in the package's Node vitest environment.

### 3. Strategy lists by mode

For `kind: "text"` only:

| Resolved mode | Strategies |
|---|---|
| human | `human-like-typing` → `exec-command` → `native-setter` (unchanged) |
| fast | `exec-command` → `native-setter` |

`"value"` and `"rich"` ignore the mode. `exec-command` (select + `insertText`) goes through the browser's editing pipeline, so React-style `onChange` handlers fire. `native-setter` remains the fallback where `execCommand` is unavailable.

### 4. Time budget for human typing

`typeTextHumanLike` takes a deadline. Once it passes, the loop stops, writes the full value through the native setter, dispatches `input`, then `change` — the same events the loop's last step would have produced.

- Budget: `config.humanTypingBudgetMs = 15_000`. The 30 s call cap must also cover up to 5 s of actionability wait, the click animation, the 300 ms verification window and up to 3 s of settling, so 15 s leaves a safe margin.
- Because the budget ends well inside the call cap, the loop cannot outlive the call. This removes the "keeps typing after failure" problem without plumbing an abort signal.

Alternatives: failing with an error when human mode is too slow (reintroduces failures the agent must recover from); raising `tabCallTimeoutMs` with value length (long fills would still take minutes and many MCP clients time out first).

### 5. Auto threshold of 200 characters

`config.autoFastTypingThreshold = 200`. At the average 65 ms per character, 200 characters take about 13 s, inside the 15 s budget. Most form fields an agent types into (names, search terms, short messages) stay in human mode; longer text gains nothing from per-character events and is where timeouts happen. Values slightly over budget are still covered by Decision 4.

### 6. Pass the mode as a trailing optional positional argument

Every layer adds `typing?: FillTyping` as the last parameter of its fill methods, matching `scrollPage(direction, amount?)`. The server sends `args: [tabId, readablePath, value, typing]`. An older extension ignores the fourth argument; an older server sends three.

## Risks / Trade-offs

- [A site needs key events for text over 200 characters, such as a counter driven by `keydown`] → The agent can pass `typing: "human"`. The tool description says when to use it.
- [Human mode with very long text gets key events only for the first part] → Documented in the tool description; the field still ends with the full value.
- [`execCommand` is deprecated and could be removed or blocked on some pages] → `native-setter` stays as the fallback, as today.
- [The two copies of the tool descriptions drift] → Update both in the same task; prompt evals read the provider copy.
- [Timing-based e2e tests are flaky in CI] → Assert outcomes (final value, React state, presence or absence of per-character key events) rather than durations, and give the long human-mode test its own timeout.

## Migration Plan

No data or config migration. The server and extension can ship in either order; the parameter is optional on both sides and no major version bump is needed. Rollback is a plain revert: removing the parameter returns to today's behavior.

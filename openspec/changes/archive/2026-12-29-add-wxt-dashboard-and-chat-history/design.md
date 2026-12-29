# Design

## Context

`apps/ext-wxt` serves an MV3/MV2 browser-agent UI in the sidepanel (`entrypoints/sidepanel/`). Settings lived at `#/settings` inside the sidepanel, and `BrowserAgentUseCase` kept sessions purely in memory. `ExtensionDrivingAgentRpc` already multiplexes multiple connected UI documents over `browser.runtime` ports (`mbk:agent`), so a full-tab Dashboard page can reuse `useAgentSessions`, `useAgentThread`, and `useAgentSettings` directly.

## Decisions

1. **Unlisted WXT page `entrypoints/dashboard/`**: WXT compiles `entrypoints/dashboard/index.html` + `main.tsx` to `dashboard.html` with typed `browser.runtime.getURL("/dashboard.html")`. `openDashboard()` queries `browser.tabs.query({ url: `${baseUrl}*` })` to activate and focus an existing tab instead of opening duplicates.
2. **Hexagonal persistence port + IndexedDB adapter**:
   - `AgentSessionStoreOutputPort` lives in `packages/core-extension/src/output-ports/agent-session-store.ts` and is `@optional()`-injected in `BrowserAgentUseCase` so `apps/evals` and existing callers need no changes.
   - `DrivenAgentSessionStore` lives in `packages/extension-driven-session-store` and stores each session record in IndexedDB (`mbk-agent-history` / `sessions` store, `keyPath: "session.sessionId"`), avoiding `chrome.storage.local`'s 10 MB quota and supporting O(1) per-session writes.
   - Per-session writes in `BrowserAgentUseCase` are serialized via a promise chain per `sessionId` so rapid durable events never race.
3. **Restart recovery & auto-titling**: Hydrating a `"running"` session resets it to `"idle"` and saves it. The first user message on an untitled session sets `session.title` (collapsed whitespace, max 60 chars).
4. **Categorized Dashboard Settings**: `SETTINGS_CATEGORIES` defines the ordered list of settings categories (initially only `{ id: "provider", label: "Provider", ... }`), rendered as a left category list beside `ProviderSettingsPanel` inside `DashboardSettingsScreen`. Old sidepanel `SettingsPage` and `SettingsScreen` are removed.
5. **Pure-props screens + Storybook**: All new Dashboard screens and panels (`DashboardShell`, `DashboardChatsScreen`, `DashboardSettingsScreen`, `ProviderSettingsPanel`) take plain props (hrefs and callbacks, no router imports) and ship with Storybook stories using a `dashboardFrame` decorator.

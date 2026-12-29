# Tasks

## 1. Core Persistence Port & Use Case
- [x] 1.1 Define `AgentSessionStoreOutputPort` and `PersistedAgentSession` in `packages/core-extension/src/output-ports/agent-session-store.ts` and re-export from `output-ports/index.ts` and `src/index.ts`.
- [x] 1.2 Update `BrowserAgentUseCase` in `packages/core-extension/src/core/browser-agent.ts` with optional `AgentSessionStoreOutputPort` injection, lazy hydration (`running` → `idle` recovery), serialized per-session persistence, deletion on `endSession`, and first-message auto-titling; update input-port doc comments.

## 2. IndexedDB Driven Adapter Package
- [x] 2.1 Scaffold `packages/extension-driven-session-store` (`package.json`, `moon.yml`, `tsconfig.json`, `vitest.config.ts`, `src/index.ts`, `src/services/driven-agent-session-store.ts`) implementing `AgentSessionStoreOutputPort` over IndexedDB (`mbk-agent-history` / `sessions`) and register it in root `tsconfig.json` and `yarn install`.
- [x] 2.2 Add Vitest unit tests in `packages/extension-driven-session-store/src/services/driven-agent-session-store.test.ts` covering IndexedDB round-trip and `BrowserAgentUseCase` persistence, restart recovery, auto-titling, and deletion.

## 3. WXT Wiring & Sidepanel Updates
- [x] 3.1 Wire `DrivenAgentSessionStore` in `apps/ext-wxt/utils/compose-agent-container.ts` and register `extension-driven-session-store` in `apps/ext-wxt/{wxt.config.ts,moon.yml,tsconfig.json}`.
- [x] 3.2 Add `apps/ext-wxt/utils/open-dashboard.ts` (open or focus existing `dashboard.html` tab) and expose `deleteSession` in `apps/ext-wxt/hooks/use-agent.ts`.
- [x] 3.3 Replace the Settings icon with a Dashboard icon in `ChatThreadScreen`, wire `onOpenDashboard` in `ChatPage`, add optional `onDelete` to `SessionListItem`, and remove the sidepanel `/settings` route (`routes/paths.ts`, `routes/router.tsx`, `pages/settings-page.tsx`).

## 4. Dashboard Web Page (Chat History & Categorized Settings)
- [x] 4.1 Add the unlisted WXT entrypoint `apps/ext-wxt/entrypoints/dashboard/{index.html,main.tsx}` and hash routing (`routes/dashboard-paths.ts`, `routes/dashboard-router.tsx`, `routes/dashboard-layout.tsx`) with `components/screens/dashboard-shell.tsx`.
- [x] 4.2 Implement interactive Chat History on the Dashboard (`components/screens/dashboard-chats-screen.tsx`, `pages/dashboard-chats-page.tsx`).
- [x] 4.3 Implement categorized Settings on the Dashboard starting with `Provider` (`components/fragments/provider-settings-panel.tsx`, `components/screens/dashboard-settings-screen.tsx`, `pages/dashboard-settings-page.tsx`) and remove the obsolete sidepanel `settings-screen.tsx` and its story.

## 5. Storybook & Verification
- [x] 5.1 Add `dashboardFrame` in `story-fixtures.tsx`, update `chat-thread-screen.stories.tsx` and `session-list-item.stories.tsx`, and add Storybook stories for `DashboardShell`, `DashboardChatsScreen`, `DashboardSettingsScreen`, and `ProviderSettingsPanel`.
- [x] 5.2 Run unit tests (`extension-driven-session-store:test`, `ext-wxt:test`), extension builds (`ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`), `storybook:build`, `scripts:biome-check`, `scripts:syncpack-lint`, and `CI=1 moon check --all`, verifying `dashboard.html` is emitted.

# Proposal: WXT Dashboard Web Page, Persistent Chat History & Categorized Settings

## Why

The `apps/ext-wxt` extension currently crams settings inside the narrow sidepanel (`#/settings`), offers no full-page view for managing conversations or configurations, and keeps browser-agent sessions only in memory inside the MV3 service worker — losing all chat history whenever the background worker restarts after being idle.

Moving settings and full chat history to a dedicated extension Dashboard web page gives users room to browse and continue past conversations, organizes settings by category so future settings sections slot in cleanly, and persists sessions in IndexedDB so chat history survives background worker restarts.

## What Changes

- **WXT Dashboard web page (`apps/ext-wxt`)**:
  - Add an unlisted full-tab WXT entrypoint (`entrypoints/dashboard/index.html` + `main.tsx`) served at `dashboard.html` with hash routing (`#/chats`, `#/chats/:sessionId`, `#/settings`, `#/settings/:category`).
  - Provide a two-section left navigation rail: **Chat History** and **Settings**.
  - **Chat History**: two-pane interactive workspace (left session list with New chat and Delete chat; right live chat thread reusing `MessageList` and `Composer`).
  - **Categorized Settings**: category sidebar + content panel, with one initial category — **Provider** (model selection and OpenAI-compatible connections).
- **Sidepanel navigation (`apps/ext-wxt`)**:
  - Replace the top-right Settings icon in `ChatThreadScreen` with a Dashboard icon (`DashboardIcon`) that opens or focuses the `dashboard.html` tab.
  - Remove the sidepanel `/settings` route (`pages/settings-page.tsx`, `components/screens/settings-screen.tsx`).
- **Persistent chat sessions (`packages/core-extension`, `packages/extension-driven-session-store`)**:
  - Define `AgentSessionStoreOutputPort` in `packages/core-extension` and wire optional lazy hydration, per-session persistence, `"running"` → `"idle"` restart recovery, and auto-titling from the first user message in `BrowserAgentUseCase`.
  - Implement `DrivenAgentSessionStore` backed by IndexedDB (`mbk-agent-history` database) in a new `packages/extension-driven-session-store` driven adapter package, bound in `apps/ext-wxt/utils/compose-agent-container.ts`.
- **Storybook**: add stories for the new Dashboard screens and `ProviderSettingsPanel`, and update sidepanel stories.

## Capabilities

### New Capabilities

- `ext-wxt-dashboard`: Full-tab extension Dashboard web page with interactive Chat History, categorized Settings (starting with `Provider`), and sidepanel Dashboard launcher replacing the sidepanel Settings icon/route.
- `agent-session-persistence`: Durable IndexedDB persistence of browser-agent sessions, transcripts, and model messages across background worker restarts, with `"running"` → `"idle"` recovery and first-message auto-titling.

### Modified Capabilities

*(none)*

## Impact

- `packages/core-extension`: adds `AgentSessionStoreOutputPort` and updates `BrowserAgentUseCase` (backwards-compatible via `@optional()` injection so `apps/evals` stays unchanged).
- `packages/extension-driven-session-store`: new driven adapter package with Vitest unit tests.
- `apps/ext-wxt`: adds `entrypoints/dashboard/`, dashboard routes/pages/screens/fragments, updates sidepanel `ChatThreadScreen`/`ChatPage`/`router.tsx`/`SessionListItem`/`useAgentSessions`, removes sidepanel `SettingsPage`/`SettingsScreen`.
- `tsconfig.json`, `yarn.lock`: registers the new workspace package.

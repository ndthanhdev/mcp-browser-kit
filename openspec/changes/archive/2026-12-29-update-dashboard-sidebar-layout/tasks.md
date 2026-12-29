# Tasks

## 1. Brand Icon & Search Dialog
- [x] 1.1 Create `apps/ext-wxt/components/elements/brand-icon.tsx` mirroring `apps/ext-wxt/assets/icon.svg` and add `brand-icon.stories.tsx`.
- [x] 1.2 Create `apps/ext-wxt/components/fragments/conversation-search-dialog.tsx` (command-palette modal with filtering, keyboard navigation, and new conversation action) and add `conversation-search-dialog.stories.tsx`.

## 2. Collapsible Dashboard Sidebar & Single-Pane Chat Thread
- [x] 2.1 Refactor `apps/ext-wxt/components/screens/dashboard-shell.tsx` to implement the unified collapsible sidebar (`<icon> --- <search> | <collapse>`, `<new conversation>`, `<divider>`, `<history flex: 1>`, bottom-pinned `<settings>`) with narrow icon-rail collapsed mode.
- [x] 2.2 Simplify `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx` to remove the duplicate 300px session list column and focus on the active chat thread / empty state.

## 3. Layout Wiring & Storybook Updates
- [x] 3.1 Update `apps/ext-wxt/routes/dashboard-layout.tsx` to own `useAgentSessions()`, collapse state, search dialog state, `Cmd/Ctrl+K` shortcut, and Outlet context, and update `apps/ext-wxt/pages/dashboard-chats-page.tsx` to consume it.
- [x] 3.2 Update `apps/ext-wxt/components/screens/dashboard-shell.stories.tsx` and `apps/ext-wxt/components/screens/dashboard-chats-screen.stories.tsx` to match the updated props and states.

## 4. Verification & Archive
- [x] 4.1 Run `ext-wxt:test`, `extension-driven-session-store:test`, `ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`, `storybook:build`, `scripts:biome-check`, `scripts:syncpack-lint`, and `CI=1 moon check --all`.

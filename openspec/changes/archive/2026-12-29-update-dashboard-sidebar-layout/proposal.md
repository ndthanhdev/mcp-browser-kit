# Proposal: Update Dashboard Left Sidebar Layout

## Why

The initial Dashboard layout places a 220px navigation rail ("Chat History" / "Settings") beside a second 300px "Chat History" session list pane, creating two stacked left sidebars that consume horizontal space and separate conversation switching from the primary navigation chrome. Modern AI workspaces unify navigation and conversation history into a single collapsible left sidebar with quick search, new-conversation creation, and a bottom-pinned Settings link.

## What Changes

- **Unified Collapsible Left Sidebar (`DashboardShell`)**: Replace the two-link navigation rail with a single vertical sidebar structured as:
  1. Top header row: brand icon (`BrandIcon`) on the left, spacer, and Search + Collapse/Expand icon buttons on the right.
  2. Primary action row: **New conversation** button.
  3. Divider.
  4. Scrollable **Chat History** list (`flex: 1`) with active selection and per-session delete.
  5. Bottom-pinned **Settings** button opening the Settings page (`#/settings/provider`).
- **Narrow Icon Rail Collapsed Mode**: Clicking the Collapse button collapses the sidebar from `260px` to a `56px` icon rail displaying the brand icon, Expand, Search, New conversation, and bottom-pinned Settings icons with tooltips.
- **Command-Palette Search Modal (`ConversationSearchDialog`)**: Clicking Search (or pressing `Cmd/Ctrl+K`) opens a modal search dialog that filters conversations by title/status with keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Escape`) to jump straight to a thread.
- **Single-Pane Chat Thread Workspace (`DashboardChatsScreen`)**: Remove the redundant 300px session list column from `DashboardChatsScreen` so the main area renders only the active conversation thread (or empty state).
- **Layout-Owned Session State (`DashboardLayout`)**: Lift `useAgentSessions()`, sidebar collapse state, search modal state, and `Cmd/Ctrl+K` shortcut into `DashboardLayout` and share session state with `DashboardChatsPage` via router outlet context.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Unify Dashboard Chat History into a collapsible left sidebar with brand icon, modal conversation search, new conversation button, flex-growing history list, and bottom-pinned Settings button.

## Impact

- `apps/ext-wxt/components/elements/brand-icon.tsx` (+ story)
- `apps/ext-wxt/components/fragments/conversation-search-dialog.tsx` (+ story)
- `apps/ext-wxt/components/screens/dashboard-shell.tsx` (+ story)
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx` (+ story)
- `apps/ext-wxt/routes/dashboard-layout.tsx`
- `apps/ext-wxt/pages/dashboard-chats-page.tsx`

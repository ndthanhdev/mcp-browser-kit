# Design: Update Dashboard Left Sidebar Layout

## Overview

Consolidate the Dashboard's navigation and conversation list into a single collapsible left sidebar inside `DashboardShell`, backed by layout-level session state in `DashboardLayout` and a command-palette `ConversationSearchDialog`.

## Architecture & Component Boundaries

### Pure, Router-Free UI Components (`apps/ext-wxt/components/`)
- **`BrandIcon`** (`components/elements/brand-icon.tsx`): MUI `SvgIcon` rendering the MCP Browser Kit emblem from `apps/ext-wxt/assets/icon.svg` (`viewBox="0 0 24 24"`, emerald stroke/fill), ensuring identical rendering in both WXT and Storybook.
- **`ConversationSearchDialog`** (`components/fragments/conversation-search-dialog.tsx`): Modal command palette (`MUI Dialog`, `maxWidth="sm"`, `fullWidth`) with an auto-focused search input, newest-first filtered session list, keyboard navigation (`ArrowUp`, `ArrowDown`, `Enter`, `Escape`), and a quick `"New conversation"` fallback action.
- **`DashboardShell`** (`components/screens/dashboard-shell.tsx`):
  - **Expanded (`260px`)**: Header (`<BrandIcon />` link | spacer | Search `IconButton` | vertical `Divider` | Collapse `IconButton`), `"New conversation"` button, `<Divider />`, scrollable `<List>` of `SessionListItem`s (`flex: 1, minHeight: 0, overflowY: "auto"`), `<Divider />`, and bottom-pinned `"Settings"` `ListItemButton`.
  - **Collapsed (`56px`)**: Narrow icon rail with centered `BrandIcon` link, Expand `IconButton`, Search `IconButton`, New conversation `IconButton`, `<Divider />`, `flex: 1` spacer, `<Divider />`, and bottom-pinned Settings `IconButton`, each wrapped in a `Tooltip`.
- **`DashboardChatsScreen`** (`components/screens/dashboard-chats-screen.tsx`): Single-pane interactive chat thread (title bar, `MessageList`, optional error `Alert`, `Composer`, or centered `EmptyState` when no session is active).

### Layout Wiring (`apps/ext-wxt/routes/dashboard-layout.tsx`)
- Calls `useAgentSessions()` once and exposes `{ sessions, sessionsError, createSession, deleteSession }` via `<Outlet context={...} />` (`useDashboardOutletContext`).
- Manages `collapsed` (boolean, default `false`), `searchOpen` (boolean, default `false`), and a `window` `keydown` listener for `(metaKey || ctrlKey) && key.toLowerCase() === "k"` that prevents default browser search and toggles `searchOpen`.
- Handles `onNewConversation` (creates session, closes search dialog, navigates to `#/chats/:sessionId`) and `onDeleteSession` (deletes session; if active, navigates to the next newest session or `#/chats`).
- Passes `activeSessionId` from `useParams()` so the active conversation stays highlighted in the sidebar while viewing `#/chats/:sessionId`.

## Trade-offs
- **Outlet context vs. duplicate `useAgentSessions()` hooks**: Sharing sessions through `Outlet` context avoids redundant `listSessions()` RPC traffic and guarantees sidebar and chat page observe the exact same list snapshot.
- **Router-free components**: Keeping `DashboardShell`, `ConversationSearchDialog`, and `DashboardChatsScreen` pure (plain `href` strings and callbacks) preserves clean Storybook isolation with zero router/extension-polyfill dependencies.

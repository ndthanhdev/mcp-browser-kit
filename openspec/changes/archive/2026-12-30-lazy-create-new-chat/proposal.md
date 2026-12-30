# Proposal

## Why

Clicking **New chat** in the Dashboard or sidepanel currently calls `createSession()` immediately, persisting a blank untitled thread into IndexedDB and adding it to the sidebar/chat list on every click. Repeatedly clicking **New chat** (or opening the sidepanel with empty history) accumulates duplicate empty `"New chat"` threads.

## What Changes

- **Lazy session creation on first message (Dashboard & sidepanel)**:
  - Clicking **New chat** in the Dashboard (sidebar, collapsed rail, search dialog, or unavailable-thread fallback) navigates to the blank new-chat composer at `#/chats` without creating a session.
  - Clicking **New chat** in the sidepanel (`SessionListScreen` or unavailable-thread fallback) navigates to `#/chats/new`, rendering a blank composer without creating a session.
  - Opening the sidepanel at `#/` with no existing sessions displays the blank new-chat composer directly instead of auto-creating an empty session (while still resuming the newest existing session when history exists).
  - Sending the first message from the blank composer creates the session, submits the message, and navigates (`replace: true`) to `#/chats/:sessionId`. If accepting the first message fails, any newly created empty session is cleaned up, the user's draft is preserved, and the error is shown.
- **Gemini-style centered composer on empty threads (Dashboard & sidepanel)**:
  - When a thread has no messages (`items.length === 0` and not typing)—including a blank new-chat draft or an existing empty session—vertically center the prompt heading and pill `Composer` in the middle of the chat pane rather than pinning the input to the bottom. Once messages appear, render the scrollable transcript above the bottom-pinned `Composer`.
- **Hydration flash fix (`useAgentThread`)**:
  - Track the hydrated `sessionId` so transitioning from draft mode (`sessionId === undefined`) to `#/chats/:sessionId` does not flash a stale "This chat is no longer available" state before the new session hydrates.
- **Unit tests & Storybook**:
  - Add unit tests for the lazy session creation helper (`utils/start-session.test.ts`).
  - Update `DashboardChatsScreen` and `ChatThreadScreen` stories to cover draft new-chat mode.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `ext-wxt-dashboard`: Add the requirement that starting a new chat in the Dashboard or sidepanel opens a blank composer and creates/persists the thread lazily only when the first message is sent.

## Impact

- `apps/ext-wxt/utils/start-session.ts` (new) + `apps/ext-wxt/utils/start-session.test.ts` (new)
- `apps/ext-wxt/hooks/use-agent.ts`
- `apps/ext-wxt/routes/dashboard-layout.tsx`
- `apps/ext-wxt/pages/dashboard-chats-page.tsx`
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx` (+ stories)
- `apps/ext-wxt/routes/paths.ts`
- `apps/ext-wxt/routes/router.tsx`
- `apps/ext-wxt/pages/chats-page.tsx`
- `apps/ext-wxt/pages/chat-page.tsx`
- `apps/ext-wxt/components/screens/chat-thread-screen.tsx` (+ stories)

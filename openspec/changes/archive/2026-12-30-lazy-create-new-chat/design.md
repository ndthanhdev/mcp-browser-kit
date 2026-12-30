# Design

## Context

Currently, `DashboardLayout`, `DashboardChatsPage`, `ChatsPage`, and `ChatPage` all call `createSession()` eagerly when clicking **New chat** (or when opening the sidepanel with no sessions). `BrowserAgentUseCase.createSession()` immediately persists an untitled session to IndexedDB and emits `session-created`, so repeated clicks pile up empty `"New chat"` rows. See `proposal.md` for motivation.

In `BrowserAgentUseCase`, `sendMessage()` resolves as soon as the turn is accepted—after deriving `session.title` from the first user message, setting `status: "running"`, appending durable `user-message` and `turn-started` history events, and starting the async turn loop.

## Goals / Non-Goals

**Goals:**
- Make **New chat** clicks completely idempotent in both the Dashboard and sidepanel by decoupling the draft composer view from session creation.
- Create and persist a session only when the user submits the first non-empty message, leaving zero orphaned empty threads on repeated clicks or failed sends.
- Prevent transient UI flashes when transitioning from the draft composer to `#/chats/:sessionId`.

**Non-Goals:**
- Changing `BrowserAgentInputPort` or `BrowserAgentUseCase` RPC/persistence contracts.
- Auto-deleting legacy empty sessions that were already persisted before this change (users can still delete them normally).
- Changing how existing threads send follow-up messages.

## Decisions

### 1. Draft routes: `#/chats` in Dashboard, `#/chats/new` in sidepanel
- **Dashboard:** Make `#/chats` (`dashboardRoutePaths.chats`) the draft new-chat composer directly, removing the `useEffect` in `DashboardChatsPage` that auto-redirected `#/chats` to the newest session. Clicking **New chat** (sidebar, collapsed rail, search dialog) or the brand logo (`homeHref = "#/chats"`) navigates to `/chats`. Because the thread list is always visible in the Dashboard sidebar, opening directly to a ready composer matches standard chat dashboards and makes **New chat** naturally idempotent with no extra route segment.
- **Sidepanel:** Keep `#/` redirecting to the newest session when history exists (since the sidepanel shows one view at a time and users expect reopening it to resume their latest chat), render the draft composer directly on `#/` when `sessions.length === 0` (removing the eager `createSession()` call), and add `routePaths.newChat = "/chats/new"` (`hrefs.newChat = "#/chats/new"`, mounted before `/chats/:sessionId` in `router.tsx`) for explicit **New chat** navigation from `SessionListScreen` or unavailable-thread fallback.
- **Alternative considered:** Adding `/chats/new` to Dashboard as well and keeping `/chats` auto-redirecting. Rejected because `#/chats` already has to handle zero sessions without a session ID, and clicking the Dashboard brand logo (`#/chats`) is cleaner when it opens a fresh composer rather than bouncing back to an old thread.

### 2. Pure lazy-start helper (`apps/ext-wxt/utils/start-session.ts`)
- **Choice:** Extract `startSessionWithMessage(content: string, client: StartSessionClient): Promise<AgentSession>` that validates non-empty trimmed content, calls `client.createSession()`, then calls `client.sendMessage({ sessionId, message: { content } })`. If `sendMessage` rejects, perform best-effort `client.endSession(session.sessionId).catch(() => undefined)` before rethrowing.
- **Order of operations:** Call `await startSessionWithMessage(content)` *before* `navigate(chatPath(created.sessionId), { replace: true })`. Because `sendMessage()` resolves immediately on turn acceptance (after title derivation and durable `user-message`/`turn-started` recording), navigating right after ensures `useAgentThread` hydrates the new thread with the user's message and title already present.
- **In-flight guard:** Track a `starting` state/ref on the page so pressing Enter or clicking Send twice while `startSessionWithMessage` is in flight cannot create two sessions; disable the composer while `starting` is true. On failure, restore the user's draft text and display the error message.
- **Testability:** Putting this helper in `apps/ext-wxt/utils/start-session.ts` allows direct Vitest coverage under the existing Node test harness (`utils/**/*.test.ts`).

### 3. Per-session hydration tracking in `useAgentThread`
- **Choice:** Replace the plain `hydrated: boolean` state with a tracked hydrated key (e.g. `{ hasHydrated: boolean; sessionId: string | undefined }`) so `hydrated` is `true` only when `hasHydrated && hydratedFor === sessionId`, and expose `session` only when `session?.sessionId === sessionId`. Add a cancellation flag inside the hydration `useEffect` so stale responses from an earlier `sessionId` are discarded.
- **Rationale:** When transitioning from draft mode (`sessionId === undefined`, previously hydrated) to `/chats/:newId`, a plain `boolean` stays `true` during the first render before `useEffect` resets it, causing a 1-frame flash of `"This chat is no longer available"`. Keying hydration by `sessionId` eliminates the flash entirely.

### 4. Pure-props screen updates & Gemini-style empty-thread centering
- **`DashboardChatsScreen`:** Render the chat workspace in both active-session mode and draft new-chat mode. Accept `loading?: boolean`, `sessionMissing?: boolean`, and `composerDisabled?: boolean` (replacing the old `hasSessions`-based empty-state wall that blocked typing until clicking a button). Only show an `EmptyState` when `loading` (loading chat) or `sessionMissing` ("This chat is no longer available" with a "New chat" action navigating to `#/chats`).
- **`ChatThreadScreen`:** Make `session?: AgentSession` optional (falling back to `"New chat"` in the toolbar and `running={session?.status === "running"}`) and add optional `composerDisabled?: boolean` so the exact same screen serves both draft new chats and active sessions.
- **Gemini-style centered empty state (`items.length === 0 && !typing`):** In both `DashboardChatsScreen` and `ChatThreadScreen`, when the thread has no messages and is not running, render a vertically centered flex container (`flex: 1`, `justifyContent: "center"`, `alignItems: "center"`) containing the greeting heading/subtitle, any error `Alert`, and the pill `Composer` together at center height (constrained to `CHAT_CONTENT_MAX_WIDTH = 768` in Dashboard, full width in sidepanel). As soon as `items.length > 0 || typing`, switch to the standard layout (`flex: 1` `MessageList` above the bottom-pinned `Composer`).

## Risks / Trade-offs

- **Dashboard landing behavior changes from auto-opening newest thread to opening a fresh composer** → Intentional and consistent with modern chat dashboards (ChatGPT/Claude/Gemini); all existing threads remain immediately visible and one click away in the left sidebar.
- **Transient streaming tokens arriving between `sendMessage()` resolving and `useAgentThread` subscribing** → In practice, LLM first-token latency (hundreds of milliseconds) far exceeds local hash navigation + React effect subscription (~1–5ms), and durable `user-message`/`turn-started` plus final `assistant-message` events are persisted regardless.
- **Orphaned session if `endSession` cleanup also fails during a background disconnect** → Best-effort cleanup handles normal errors; if the background worker itself crashed mid-call, the session was not committed or can be deleted normally.

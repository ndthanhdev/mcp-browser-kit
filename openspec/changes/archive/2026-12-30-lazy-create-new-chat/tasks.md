# Tasks

## 1. Lazy Session Helper & Agent Hook

- [x] 1.1 Create `apps/ext-wxt/utils/start-session.ts` with `startSessionWithMessage(content, client)` (whitespace guard, `createSession`, `sendMessage`, best-effort `endSession` cleanup on `sendMessage` failure) and unit tests in `apps/ext-wxt/utils/start-session.test.ts`; verify with `moon run ext-wxt:test`.
- [x] 1.2 Update `apps/ext-wxt/hooks/use-agent.ts` to expose `startSessionWithMessage` from `useAgentSessions` and key `useAgentThread`'s `hydrated` / `session` state by `sessionId` (with stale-fetch cancellation) so navigating from draft mode to `#/chats/:sessionId` never flashes an unavailable state; verify with `yarn --cwd apps/ext-wxt compile`.

## 2. Dashboard Lazy New Chat

- [x] 2.1 Update `apps/ext-wxt/routes/dashboard-layout.tsx`, `apps/ext-wxt/pages/dashboard-chats-page.tsx`, and `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx` so **New chat** navigates to `#/chats` without creating a session, `#/chats` displays the blank composer ready for input, empty threads (`items.length === 0 && !typing`) vertically center the greeting and pill `Composer` in Gemini style, sending the first message creates the session lazily (with in-flight guard and draft/error recovery on failure) and replaces the route with `#/chats/:sessionId`, and unavailable `:sessionId` routes show a recovery state linking back to `#/chats`; update `apps/ext-wxt/components/screens/dashboard-chats-screen.stories.tsx` and verify with `yarn --cwd apps/ext-wxt compile`.

## 3. Sidepanel Lazy New Chat

- [x] 3.1 Add `newChat: "/chats/new"` / `hrefs.newChat` in `apps/ext-wxt/routes/paths.ts` and mount it before `/chats/:sessionId` in `apps/ext-wxt/routes/router.tsx`, then update `apps/ext-wxt/pages/chats-page.tsx`, `apps/ext-wxt/pages/chat-page.tsx`, and `apps/ext-wxt/components/screens/chat-thread-screen.tsx` so clicking **New chat** navigates to `#/chats/new` without creating a session, `#/` with empty history renders the draft composer directly (while `#/` with existing history still resumes the newest chat), empty threads (`items.length === 0 && !typing`) vertically center the greeting and pill `Composer` in Gemini style, and sending the first message lazily creates and opens the session; update `apps/ext-wxt/components/screens/chat-thread-screen.stories.tsx` and verify with `yarn --cwd apps/ext-wxt compile`.

## 4. Verification

- [x] 4.1 Run `moon run storybook:storybook-build`, `moon run ext-wxt:build`, `moon run ext-wxt:test`, and `moon run scripts:biome-check` and confirm all checks pass.

## Workflow follow-up

- Archive the change with `openspec-archive-change` once implementation is complete and verified, then run `moon run scripts:openspec-validate`.

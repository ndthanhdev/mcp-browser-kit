# Design

## Context

`DashboardChatsScreen` and `ChatThreadScreen` currently render two separate JSX branches when `isEmptyThread` toggles, causing the `Composer` to unmount and snap abruptly between center and bottom. In addition, when a draft new chat submits its first message and navigates to `#/chats/:sessionId`, `loading` briefly turns `true` while `useAgentThread` hydrates, unmounting the workspace into `"Loading chat…"` and killing any transition. Meanwhile, `Composer` currently has a tight `~46px` height (`py: 0.75`, `34px` button). See `proposal.md` for motivation.

`MbkThemeProvider` maps the brand's `move` motion token (`300ms`, standard easing; `0ms` under `prefers-reduced-motion: reduce`) to `theme.transitions.duration.standard` and `theme.transitions.easing.easeInOut`.

## Goals / Non-Goals

**Goals:**
- Keep one persistent `Composer` DOM subtree across empty and active thread states so vertical movement and size changes transition smoothly in both directions.
- Prevent the newly created session's initial hydration from unmounting the composer.
- Give the pill `Composer` a more comfortable, Gemini-like size in active chats and an expanded hero height in empty threads.

**Non-Goals:**
- Introducing third-party animation libraries (e.g., Framer Motion).
- Changing message streaming, session creation semantics, or routing.

## Decisions

### 1. Single persistent flex layout with animated bottom spacer (`flex-grow`)
- **Choice:** Render a single vertical flex container in both `DashboardChatsScreen` and `ChatThreadScreen`:
  1. **Top region (`flex: 1`, `minHeight: 0`, `display: "flex"`, `flexDirection: "column"`)**: when `isEmptyThread` is true, aligns the greeting heading/subtitle at the bottom (`justifyContent: "flex-end"`, `pb: 2.5`) directly above the composer; when messages exist, renders `MessageList` (`flex: 1`).
  2. **Persistent Composer wrapper**: stays mounted at the exact same position in the tree (`width: "100%"`, `maxWidth: 768` in Dashboard), containing any error `Alert` and `<Composer expanded={isEmptyThread} ... />`.
  3. **Bottom flex spacer (`aria-hidden`)**: `flexBasis: 0`, `flexGrow: isEmptyThread ? 1.15 : 0`, transitioning `flex-grow` with `theme.transitions.create("flex-grow", { duration: theme.transitions.duration.standard, easing: theme.transitions.easing.easeInOut })`.
- **Rationale:** CSS `flex-grow` animates smoothly between `1.15` (optical center lift matching Gemini) and `0` (bottom-pinned) in both Chromium and Firefox, keeps the input mounted without losing focus, and automatically collapses to `0ms` when `prefers-reduced-motion: reduce` is enabled via `MbkThemeProvider`.

### 2. Preserve workspace mount while hydrating a just-created session
- **Choice:** In `DashboardChatsPage` and `ChatPage`, record `pendingSessionIdRef.current = created.sessionId` right before calling `navigate(..., { replace: true })` after `startSessionWithMessage` resolves, and clear it once hydrated or on leaving that session. While `sessionId === pendingSessionIdRef.current && !hydrated`, keep `loading = false` so the screen stays mounted on the empty-thread layout until the hydrated `user-message` arrives (~5ms later), triggering the smooth `isEmptyThread: true → false` transition.
- **Alternative considered:** Showing an optimistic local message before navigation. Unnecessary because `startSessionWithMessage` already persists `user-message` before `navigate`, so hydration completes in a few milliseconds and keeping the workspace mounted avoids state duplication.

### 3. Larger, smoothly expanding `Composer`
- **Choice:** Add `expanded?: boolean` to `ComposerProps`:
  - Base (active chat): `borderRadius: "28px"`, `minHeight: 60`, `pl: 2.5`, `pr: 1.25`, `py: 1.25`, `InputBase` at `fontSize: "1.0625rem"`, `lineHeight: 1.55`, `alignSelf: "flex-start"`, `40px × 40px` Send/Stop `IconButton` (`alignSelf: "flex-end"`, `20px` icon).
  - Expanded (empty thread): `minHeight: 112`, `pt: 1.75`, `pb: 1.25`, subtle elevation shadow (`0 4px 20px color-mix(in srgb, text.primary 8%, transparent)`).
  - Transition `min-height`, `padding-top`, `border-color`, and `box-shadow` with `theme.transitions.duration.standard` / `easeInOut`.
- **Rationale:** Keeping `flexDirection: "row"` with `InputBase` (`alignSelf: "flex-start"`) and `IconButton` (`alignSelf: "flex-end"`) places the text cleanly at top-left and button at bottom-right in expanded mode AND vertically centers both in 60px active mode (`10 + 40 + 10 = 60px`), so `min-height` and `padding-top` interpolate with zero layout-direction jump.

## Risks / Trade-offs

- **Slightly taller composer in narrow 360px sidepanel** → `minHeight: 112` when empty and `60px` when active still leave ~85% of a `600px` sidepanel for transcript scrolling while making typing noticeably more comfortable.

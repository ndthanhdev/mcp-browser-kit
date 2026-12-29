# Proposal: Add "More" Top-Section Entry & Hub Page (Settings, Logs)

## Why

As the Dashboard grows beyond Chat History and Settings (starting with Logs and future tools), placing every secondary page directly into the top sidebar would crowd the workspace. Adding a single **"More"** entry in the sidebar's top section (below **+ New chat**) gives users a clean, extensible hub listing **Settings** and **Logs**, while keeping the bottom-pinned **Settings** button as a fast shortcut.

## What Changes

- **Sidebar "More" Entry (`DashboardShell`)**:
  - Add a left-aligned **"More"** navigation button (`GridViewOutlinedIcon`) directly beneath **+ New chat** in the expanded sidebar top section, and as an icon button in the collapsed `56px` rail.
  - Extend `DashboardSection` to `"chats" | "more" | "settings"` so `"More"` highlights when viewing `#/more` (or `#/logs`).
  - Keep the bottom-pinned **Settings** button as a quick shortcut.
- **Dashboard "More" Page (`#/more`)**:
  - Add router-free `DashboardMoreScreen` (`components/screens/dashboard-more-screen.tsx`) and `DashboardMorePage` (`pages/dashboard-more-page.tsx`) rendering a clean list of entries:
    - **Settings** (`#/settings/provider`) — configure LLM providers and extension preferences.
    - **Logs** (`#/logs`) — extension and agent activity logs (minimal placeholder view for now; log backend deferred).
- **Dashboard "Logs" Placeholder Route (`#/logs`)**:
  - Add a minimal `DashboardLogsScreen` / `DashboardLogsPage` (or empty-state route) at `#/logs` so clicking **Logs** from **More** lands on a valid page rather than an error screen, ready for future log implementation.
- **Storybook**:
  - Add `dashboard-more-screen.stories.tsx` and update `dashboard-shell.stories.tsx` with `moreHref` and a `MoreActive` story.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Add the "More" entry to the left sidebar top section and specify the Dashboard More page listing Settings and Logs.

## Impact

- `apps/ext-wxt/routes/dashboard-paths.ts`
- `apps/ext-wxt/routes/dashboard-router.tsx`
- `apps/ext-wxt/routes/dashboard-layout.tsx`
- `apps/ext-wxt/components/screens/dashboard-shell.tsx` (+ story)
- `apps/ext-wxt/components/screens/dashboard-more-screen.tsx` (new, + story)
- `apps/ext-wxt/pages/dashboard-more-page.tsx` (new)
- `apps/ext-wxt/pages/dashboard-logs-page.tsx` (new)

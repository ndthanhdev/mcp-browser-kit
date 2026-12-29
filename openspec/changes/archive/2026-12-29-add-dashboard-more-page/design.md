# Design: Dashboard "More" Entry & Hub Page

## Routes (`apps/ext-wxt/routes/`)
- `dashboardRoutePaths`: add `more: "/more"` and `logs: "/logs"`.
- `dashboardHrefs`: add `more: "#/more"` and `logs: "#/logs"`.
- `dashboardRouter`: mount `DashboardMorePage` at `/more` and `DashboardLogsPage` at `/logs`.
- `DashboardLayout`: derive `activeSection: DashboardSection` (`"chats" | "more" | "settings"`):
  - `/settings*` → `"settings"`
  - `/more` or `/logs` → `"more"`
  - otherwise → `"chats"`

## UI Components (`apps/ext-wxt/components/screens/`)
- **`DashboardShell`**:
  - Add `moreHref: string` prop.
  - Expanded top section (`px: 1, pb: 2`): stack **+ New chat** (`AddIcon`) and **More** (`GridViewOutlinedIcon`, `component="a"`, `href={moreHref}`, `selected={activeSection === "more"}`), both left-aligned on the `16px` axis with `22px` icons and `0.9375rem` labels.
  - Collapsed `56px` rail: add **More** `IconButton` (`GridViewOutlinedIcon`, `component="a"`, `href={moreHref}`, `color={activeSection === "more" ? "primary" : "default"}`, Tooltip `"More"`) right below **New chat**.
  - Keep bottom-pinned **Settings** unchanged.
- **`DashboardMoreScreen`** (router-free):
  - Scrollable content pane (`p: 3`, `maxWidth: 720`) with header `"More"` and a bordered `Paper` `List` containing:
    1. **Settings** (`SettingsIcon`, description `"Configure LLM providers and active models."`, `href={settingsHref}`, `ChevronRightIcon`)
    2. **Logs** (`ReceiptLongIcon`, description `"Inspect extension and agent activity logs."`, `href={logsHref}`, `ChevronRightIcon`)
- **`DashboardLogsPage`**:
  - Renders a clean `EmptyState` (`ReceiptLongIcon`, title `"Logs"`, description `"Activity logs are not wired up yet."`) so `#/logs` is a valid placeholder route ready for future implementation.

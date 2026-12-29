# Proposal: Dashboard Sidebar Polish & Pill Chat Composer

## Why

The initial collapsible Dashboard sidebar and rectangular chat composer can be refined for stronger visual hierarchy and ergonomics:
- In the collapsed `56px` rail, rendering a separate Expand button below the brand icon adds clutter; hovering the brand icon to reveal the expand trigger is cleaner.
- In the expanded sidebar, adding the `"MCP Browser Kit"` brand title next to the icon, removing the vertical divider between Search and Collapse, left-aligning `+ New chat` and `Settings`, and slightly enlarging icons and labels improves scanability.
- Embedding the Send/Stop action inside a pill-shaped multiline chat input modernizes the composer across both Dashboard and sidepanel.

## What Changes

- **Collapsed Rail Hover-to-Expand**: Merge the collapsed brand icon and Expand button in `DashboardShell` into one button that shows `<BrandIcon />` at rest, swaps to `<ViewSidebarOutlinedIcon />` on hover/focus, and expands the sidebar on click.
- **Expanded Sidebar Visual Polish**: Show `<BrandIcon />` + `"MCP Browser Kit"` in the expanded header, remove the vertical separator between Search and Collapse, left-align `+ New chat` and `Settings` on a shared `16px` left axis, and increase icon (`28px`/`22px`) and text (`0.9375rem`) sizes.
- **Pill Chat Composer**: Redesign `Composer` into a `24px`-radius pill container holding a borderless multiline `InputBase` and an embedded circular Send/Stop button, with a `:focus-within` border highlight.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Refine the Dashboard left sidebar header, collapsed hover-to-expand rail, and pill chat composer.

## Impact

- `apps/ext-wxt/components/screens/dashboard-shell.tsx` (+ story)
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`
- `apps/ext-wxt/components/fragments/composer.tsx` (+ story)
- `apps/ext-wxt/components/fragments/conversation-search-dialog.tsx`

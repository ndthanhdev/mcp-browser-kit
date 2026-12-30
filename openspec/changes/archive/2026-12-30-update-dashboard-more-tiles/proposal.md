# Proposal

## Why

The Dashboard **More** page (`#/more`) currently renders **Settings** and **Logs** as rows inside a single stacked vertical list. Presenting each item as an individual clickable tile in a responsive grid makes the hub easier to scan, gives each destination clear visual identity, and scales naturally as additional Dashboard tools and diagnostic pages are added.

## What Changes

- Replace the stacked `Paper` + `List` layout in `DashboardMoreScreen` with a responsive multi-column grid of standalone interactive tile cards.
- Render each item (**Settings** linking to `#/settings/provider`, **Logs** linking to `#/logs`) as an outlined tile containing its icon, title, and description, with consistent hover and keyboard focus-visible states aligned with `MbkThemeProvider`.
- Keep existing routes (`#/more`, `#/settings/provider`, `#/logs`), `DashboardMoreScreenProps` (`settingsHref`, `logsHref`), and sidebar active-state behavior unchanged.
- Keep `DashboardMoreScreen` Storybook stories aligned with the new tile layout.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `ext-wxt-dashboard`: Update the Dashboard More page requirement so items (**Settings** and **Logs**) are displayed as individual clickable tiles in a responsive grid.

## Impact

- `apps/ext-wxt/components/screens/dashboard-more-screen.tsx`
- `apps/ext-wxt/components/screens/dashboard-more-screen.stories.tsx`

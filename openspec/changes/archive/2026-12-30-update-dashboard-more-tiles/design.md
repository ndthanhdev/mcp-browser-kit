# Design

## Context

`DashboardMoreScreen` (`apps/ext-wxt/components/screens/dashboard-more-screen.tsx`) currently renders **Settings** and **Logs** inside a single `Paper` (`variant="outlined"`) containing a MUI `List` of `ListItemButton` rows separated by a `Divider`, constrained to `maxWidth: 720`. See `proposal.md` for motivation.

The Dashboard uses MUI v9 (`@mui/material`) styled by `MbkThemeProvider` (`packages/ui-lib/src/theme.ts`), which defines CSS-variable color schemes (`light`/`dark`), an `8px` base border radius, a `16px` Gemini-inspired typography scale, and focus-visible outlines on `MuiButtonBase` / `MuiLink`.

## Goals / Non-Goals

**Goals:**
- Render each More page entry as an individual outlined interactive tile arranged in a responsive CSS grid.
- Preserve semantic anchor navigation (`href`), keyboard focusability, and `MbkThemeProvider` theme compatibility in both light and dark modes.
- Keep tile definitions data-driven inside `DashboardMoreScreen` so future destinations can be added by appending an entry.

**Non-Goals:**
- Adding new More page destinations, routes, or sidebar changes.
- Changing `DashboardMoreScreenProps` (`settingsHref`, `logsHref`) or `DashboardMorePage` routing.
- Introducing new dependencies or custom design tokens in `@mcp-browser-kit/ui-lib`.

## Decisions

### 1. Responsive CSS Grid instead of MUI `Grid`
- **Choice:** Use a `Box` with `display: "grid"`, `gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))"`, and `gap: 2` inside a container with `maxWidth: 960`.
- **Rationale:** CSS `auto-fill` with `minmax(220px, 1fr)` adapts cleanly to any pane width (whether the sidebar is expanded at `308px`, collapsed at `56px`, or the window is narrow), keeps tiles consistently sized rather than stretching two tiles across the full width (`auto-fill` vs `auto-fit`), and requires no extra MUI Grid wrapper boilerplate.
- **Alternative considered:** Fixed 2-column grid or `auto-fit`. `auto-fit` stretches two tiles too wide on large monitors; a fixed 2-column grid wouldn't scale cleanly to 3+ items on wide viewports or 1 column on narrow viewports.

### 2. MUI `Card` (`variant="outlined"`) + `CardActionArea` (`component="a"`) per tile
- **Choice:** Render each tile as an outlined `Card` (`borderRadius: 2`, `display: "flex"`, `bgcolor: "background.paper"`) wrapping a full-height `CardActionArea` rendered as an anchor (`component="a"`, `href={item.href}`) containing `CardContent` with:
  1. An icon badge (`Box` with subtle `action.hover` fill and `borderRadius: 1.5`) holding the destination icon (`SettingsIcon`, `ReceiptLongIcon`).
  2. Title (`Typography variant="subtitle1" fontWeight={600}`).
  3. Concise description (`Typography variant="body2" color="text.secondary"`).
- **Rationale:** `Card` + `CardActionArea` is standard MUI, inherits `MuiButtonBase` focus-visible styling from `MbkThemeProvider`, keeps the entire tile clickable with native link semantics (middle-click, open in new tab, keyboard Enter), and provides uniform height across tiles in a row via `height: "100%"` + `alignItems: "flex-start"`.
- **Hover feedback:** Subtle border-color highlight (`borderColor: "text.secondary"` or `primary.main` muted via `color-mix` / theme palette) transitioning over `theme.transitions.duration.shorter` so tiles clearly read as interactive without heavy elevation shadows.

### 3. Data-driven tile list inside `DashboardMoreScreen`
- **Choice:** Build a local `items` array (`id`, `title`, `description`, `href`, `icon`) from `{ settingsHref, logsHref }` and map over it to render tiles.
- **Rationale:** Eliminates duplicate tile markup between Settings and Logs and makes adding future More destinations trivial while keeping `DashboardMoreScreenProps` backwards-compatible.

## Risks / Trade-offs

- **Two tiles on a very wide container can leave trailing grid space** → Using `maxWidth: 960` with `auto-fill, minmax(220px, 1fr)` keeps tiles well-proportioned and left-aligned rather than uncomfortably stretched, matching how tile hubs look before more items are added.
- **Visual regression on narrow viewports** → `minmax(min(220px, 100%), 1fr)` guarantees zero horizontal overflow even if the container is ever narrower than `220px`.

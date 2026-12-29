# Design: Gemini-Scale App Typography

## Centralized Scale (`packages/ui-lib/src/theme.ts`)
Update `createMbkTheme` `typography`:
- `fontSize: 16` (up from MUI default `14`)
- Explicit readable variants:
  - `body1`: `{ fontSize: "1.0625rem", lineHeight: 1.6 }`
  - `body2`: `{ fontSize: "1rem", lineHeight: 1.65 }`
  - `subtitle1`: `{ fontSize: "1.0625rem", lineHeight: 1.5 }`
  - `subtitle2`: `{ fontSize: "0.95rem", lineHeight: 1.5 }`
  - `caption`: `{ fontSize: "0.8125rem", lineHeight: 1.5 }`
  - `button`: `{ fontSize: "0.9375rem" }`

## Component Refinements (`apps/ext-wxt`)
- `MarkdownContent`: inherits `body2` (`16px` / `1.65` line height); set `h1` (`1.35em`), `h2` (`1.2em`), `h3` (`1.08em`), `h4–h6` (`1em`), paragraph/list spacing `my: 1.25`, and `<pre>` with `p: 1.5`, `borderRadius: 1.5`, `bgcolor: "brand.surfaceElevated"`.
- `Composer`: bump `InputBase` `fontSize` to `"1rem"`.
- `DashboardShell`: set `EXPANDED_SIDEBAR_WIDTH = 296`, `SIDEBAR_LABEL_SX = { fontSize: "1rem" }`, brand title `fontSize: "1.0625rem"`, and align all expanded sidebar rows on a generous `24px` left content edge (`px: 1.5` outer + `px: 1.5` inner on buttons/header, `px: 3` on `"Threads"`, `pl: 3` on sidebar `SessionListItem` buttons).
- `SessionListItem`: swap `MoreHorizIcon` to `MoreVertIcon` (`⋮`).

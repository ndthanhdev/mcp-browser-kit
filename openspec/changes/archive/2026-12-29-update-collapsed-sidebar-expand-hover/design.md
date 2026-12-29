# Design: Collapsed Sidebar Brand Icon Hover-to-Expand

## Implementation

In `DashboardShell`'s collapsed branch (`56px` rail), replace the separate `BrandIcon` anchor + `Expand sidebar` button with a single `34x34` `IconButton` wrapped in `<Tooltip title="Expand sidebar" placement="right">`:
- Renders `<BrandIcon className="sidebar-brand-icon" />` (`opacity: 1` at rest) and an overlaid `<ViewSidebarOutlinedIcon fontSize="small" className="sidebar-expand-icon" />` (`position: "absolute"`, `opacity: 0` at rest).
- Uses MUI `sx` selectors (`&:hover` and `&:focus-visible`) to cross-fade opacities (`1 → 0` and `0 → 1`) with `theme.transitions.duration.shortest`, requiring zero React hover state and zero layout shift while supporting both pointer hover and keyboard focus.
- Clicking invokes `onToggleCollapsed`.

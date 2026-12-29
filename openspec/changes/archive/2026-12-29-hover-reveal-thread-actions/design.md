# Design: Show 3-Dots Thread Actions Only on Hover

In `SessionListItem`, tag the 3-dots `IconButton` with `className="thread-actions-button"` and style `ListItem` via `sx`:
- Default opacity `menuOpen ? 1 : 0` with `theme.transitions.duration.shortest` transition.
- `opacity: 1` on `&:hover .thread-actions-button`, `&:focus-within .thread-actions-button`, and `@media (hover: none)`.
- Keeping `secondaryAction` mounted prevents text reflow when hovering rows.

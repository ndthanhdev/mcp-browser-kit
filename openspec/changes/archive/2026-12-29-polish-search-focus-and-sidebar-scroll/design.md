# Design: Search Autofocus, Sidebar Scroll-to-Selected, "Threads" Heading & Confirmed Delete

## Search Modal Autofocus (`ConversationSearchDialog`)
- Attach `inputRef = useRef<HTMLInputElement>(null)` to `<InputBase>`.
- Trigger `inputRef.current?.focus()` in `slotProps.transition.onEntered` on `<Dialog>` (after MUI's `Fade` & `FocusTrap` finish) AND in a `useEffect` on `open` using `requestAnimationFrame` (covers reduced-motion / zero-duration transitions, cleaned up via `cancelAnimationFrame`).
- Track `listRef = useRef<HTMLUListElement>(null)` and scroll `[data-highlighted="true"]` into view (`block: "nearest"`) as `safeIndex` changes during keyboard navigation.

## 3-Dots Overflow Menu & Confirmation Dialog (`SessionListItem`)
- Render `<ListItem disablePadding secondaryAction={...}>` wrapping `<ListItemButton component="a" href={href} selected={selected} aria-current={selected ? "page" : undefined}>` so the 3-dots `IconButton` is a clean sibling of the `<a>` (valid HTML, no nested interactive elements).
- Clicking the 3-dots `IconButton` (`aria-label="Thread actions"`) opens an MUI `<Menu>` containing a red `Delete` `<MenuItem>`.
- Clicking `Delete` closes the menu and opens a local `<Dialog>` (`"Delete thread?"`) with `Cancel` and error-colored `Delete` actions; only confirming invokes `onDelete()`.

## "Threads" Heading & Sidebar Auto-Scroll (`DashboardShell`)
- Display a `"Threads"` caption heading (`px: 2, pb: 0.75, fontWeight: 600`) above the scrollable history `<Box>`.
- Attach `historyRef = useRef<HTMLDivElement>(null)` to the history `<Box>` and run a `useEffect` on `[collapsed, hasActiveSession, activeSessionId]` that queries `[aria-current="page"]` and calls `scrollIntoView({ block: "nearest", behavior: reducedMotion ? "auto" : "smooth" })`.

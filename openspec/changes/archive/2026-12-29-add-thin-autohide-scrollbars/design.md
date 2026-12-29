# Design: Thin Auto-Hiding Scrollbars & Divider-Free Sidebar Transitions

## App-Wide Scrollbars (`packages/ui-lib`)

### Cross-Browser CSS Strategy
Chrome 121+ disables `::-webkit-scrollbar` pseudo-elements on any element that declares standard `scrollbar-width` or `scrollbar-color`. To give Chrome custom `6px` pill thumbs while still supporting Firefox:
- Apply `::-webkit-scrollbar` (`6px × 6px`, transparent track/corner, `border-radius: 9999px` thumb) globally via `MuiCssBaseline`.
- Reset `--mbk-scrollbar-thumb: transparent` on `*` (stopping inheritance across nested scrollable containers), and set `--mbk-scrollbar-thumb` to `color-mix(in srgb, var(--mui-palette-text-primary) 22%, transparent)` on `*:hover, *:focus-within, *[data-mbk-scrolling="true"]`, darkening to `40%` on thumb hover and `55%` on thumb active.
- Gate `scrollbar-width: thin` and `scrollbar-color` strictly inside `@supports not selector(::-webkit-scrollbar)` so only non-WebKit browsers (Firefox) apply them.

### Scroll Activity Hook (`useScrollActivity`)
- Mounted once in `MbkThemeProvider`.
- Attaches a single passive capture-phase `scroll` listener on `window` (`scroll` does not bubble, so capture intercepts every scrollable element).
- Resolves `document` to `document.documentElement`, sets `data-mbk-scrolling="true"`, and manages per-element `800ms` inactivity timers in a `WeakMap<Element, ReturnType<typeof setTimeout>>` plus a `Set` of active timers cleared on unmount.

## Divider-Free Sidebar (`apps/ext-wxt`)
- Remove `<Divider />` below the top header / `+ New chat` section and use `pb: 2` spacing.
- Remove `<Divider />` above the Settings footer (both expanded and collapsed) and style the Settings container with `position: "relative"`, `zIndex: 1`, `bgcolor: "background.paper"`, an upward `boxShadow`, and a `16px` `pointer-events: none` `::before` fade gradient from `background.paper` to `transparent`.

# Proposal: App-Wide Thin Auto-Hiding Scrollbars & Divider-Free Sidebar Transitions

## Why

Default OS scrollbars in Chromium and Firefox look bulky inside compact extension surfaces (the sidepanel and Dashboard sidebar/transcript panes). Additionally, hard 1px horizontal divider lines in the Dashboard left sidebar interrupt visual flow compared to subtle spacing at the top and a soft upward shadow transition above the bottom-pinned Settings bar.

## What Changes

- **App-Wide Thin Auto-Hiding Scrollbars (`packages/ui-lib`)**:
  - Extend `MuiCssBaseline` in `packages/ui-lib/src/theme.ts` with theme-aware `6px` rounded pill scrollbars for Chromium/WebKit and thin `@supports not selector(::-webkit-scrollbar)` scrollbars for Firefox.
  - Keep scrollbar thumbs transparent while idle/unhovered and reveal them subtly on `:hover`, `:focus-within`, or active scrolling (`data-mbk-scrolling="true"`).
  - Add a passive capture-phase `useScrollActivity` hook inside `MbkThemeProvider` that sets `data-mbk-scrolling="true"` during scroll events and clears it after `800ms` of inactivity.
  - Add a `Scrollbars` showcase story in `packages/ui-lib/stories/theme.stories.tsx`.
- **Divider-Free Dashboard Sidebar (`apps/ext-wxt`)**:
  - Remove hard `<Divider />` elements in `DashboardShell`: use vertical spacing below the top section (`+ New chat` / collapsed icons) and a soft upward shadow + top fade gradient above the bottom-pinned Settings bar.

## Capabilities

### New Capabilities
- `ui-scrollbars`: App-wide thin, theme-aware, auto-hiding scrollbars managed by `MbkThemeProvider`.

### Modified Capabilities
- `ext-wxt-dashboard`: Replace hard horizontal sidebar dividers with vertical spacing below the top section and an upward shadow transition above Settings.

## Impact

- `packages/ui-lib/src/use-scroll-activity.ts` (new)
- `packages/ui-lib/src/mbk-theme-provider.tsx`
- `packages/ui-lib/src/theme.ts`
- `packages/ui-lib/stories/theme.stories.tsx`
- `apps/ext-wxt/components/screens/dashboard-shell.tsx`

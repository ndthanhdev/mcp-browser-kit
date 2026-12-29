# Tasks

## 1. App-Wide Thin Auto-Hiding Scrollbars (`packages/ui-lib`)
- [x] 1.1 Create `packages/ui-lib/src/use-scroll-activity.ts` (capture-phase passive scroll listener setting `data-mbk-scrolling="true"` with `800ms` inactivity cleanup) and call it in `packages/ui-lib/src/mbk-theme-provider.tsx`.
- [x] 1.2 Add global thin auto-hiding scrollbar styles (Chrome `6px` rounded pill + `@supports not selector(::-webkit-scrollbar)` Firefox fallback) to `MuiCssBaseline` in `packages/ui-lib/src/theme.ts`.
- [x] 1.3 Add a `Scrollbars` story in `packages/ui-lib/stories/theme.stories.tsx`.

## 2. Divider-Free Sidebar Transitions (`apps/ext-wxt`)
- [x] 2.1 Remove `<Divider />` elements in `apps/ext-wxt/components/screens/dashboard-shell.tsx`, using vertical spacing below the top section and an upward shadow + top fade transition above Settings.

## 3. Verification & Archive
- [x] 3.1 Run `ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`, `storybook:build`, `scripts:biome-check`, `scripts:syncpack-lint`, `scripts:openspec-validate`, and `CI=1 moon check --all`.

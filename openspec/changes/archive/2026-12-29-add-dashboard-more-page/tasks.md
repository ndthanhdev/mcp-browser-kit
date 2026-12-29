# Tasks

- [x] 1.1 Add `more` (`#/more`) and `logs` (`#/logs`) to `apps/ext-wxt/routes/dashboard-paths.ts` and mount them in `apps/ext-wxt/routes/dashboard-router.tsx`.
- [x] 1.2 Add the **More** entry (`GridViewOutlinedIcon`) below **+ New chat** in both expanded and collapsed modes of `apps/ext-wxt/components/screens/dashboard-shell.tsx`, and wire `moreHref` + `"more"` `activeSection` in `apps/ext-wxt/routes/dashboard-layout.tsx`.
- [x] 1.3 Create `apps/ext-wxt/components/screens/dashboard-more-screen.tsx`, `apps/ext-wxt/pages/dashboard-more-page.tsx`, and placeholder `apps/ext-wxt/pages/dashboard-logs-page.tsx`.
- [x] 1.4 Add `apps/ext-wxt/components/screens/dashboard-more-screen.stories.tsx` and update `apps/ext-wxt/components/screens/dashboard-shell.stories.tsx`.
- [x] 1.5 Run `ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`, `storybook:build`, `scripts:biome-check`, `scripts:syncpack-lint`, `scripts:openspec-validate`, and `CI=1 moon check --all`.

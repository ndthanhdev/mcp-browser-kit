# Tasks

- [x] 1.1 Fix search input autofocus (`inputRef` + `slotProps.transition.onEntered` + `requestAnimationFrame`) and keyboard result scroll-into-view in `apps/ext-wxt/components/fragments/conversation-search-dialog.tsx`.
- [x] 1.2 Replace the direct delete icon in `apps/ext-wxt/components/fragments/session-list-item.tsx` with a 3-dots (`MoreHorizIcon`) popover menu containing Delete + a `"Delete thread?"` confirmation dialog, add `aria-current="page"`, and update `session-list-item.stories.tsx`.
- [x] 1.3 Add the `"Threads"` section heading and auto-scroll to `[aria-current="page"]` in `apps/ext-wxt/components/screens/dashboard-shell.tsx`.
- [x] 1.4 Run `ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`, `storybook:build`, `scripts:biome-check`, `scripts:syncpack-lint`, `scripts:openspec-validate`, and `CI=1 moon check --all`.

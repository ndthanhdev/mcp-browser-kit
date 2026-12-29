# Tasks

- [x] 1.1 Update the collapsed sidebar in `apps/ext-wxt/components/screens/dashboard-shell.tsx` so the top brand icon swaps to the expand icon on hover/focus and expands on click (removing the duplicate expand button).
- [x] 1.2 Polish `DashboardShell` expanded sidebar: show `"MCP Browser Kit"` beside `<BrandIcon />`, remove the vertical divider between Search and Collapse, left-align `+ New chat` and `Settings`, and slightly increase sidebar icon and text sizes.
- [x] 1.3 Redesign `apps/ext-wxt/components/fragments/composer.tsx` into a pill container (`borderRadius: "24px"`) with borderless multiline `InputBase` and embedded circular Send/Stop button, and add a `Multiline` story.
- [x] 1.4 Update `CollapsedRailHoverExpand` in `dashboard-shell.stories.tsx` and align `"New chat"` copy in `dashboard-chats-screen.tsx` and `conversation-search-dialog.tsx`.
- [x] 1.5 Run `ext-wxt:wxt-build`, `ext-wxt:wxt-build-firefox`, `storybook:build`, `scripts:biome-check`, `scripts:openspec-validate`, and `CI=1 moon check --all`.

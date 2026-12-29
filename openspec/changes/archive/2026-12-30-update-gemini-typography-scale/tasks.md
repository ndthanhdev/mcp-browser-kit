# Tasks

- [x] 1.1 Update the `typography` scale in `packages/ui-lib/src/theme.ts` to a Gemini-inspired readable scale (`16px` `body2` with `1.65` line height, scaled `body1`/`subtitle`/`caption`/`button`).
- [x] 1.2 Update `apps/ext-wxt/components/elements/markdown-content.tsx` with proportional heading sizes (`h1`–`h3`), comfortable block spacing, and elevated code-block styling.
- [x] 1.3 Bump `Composer` input text to `1rem` (`apps/ext-wxt/components/fragments/composer.tsx`), update `DashboardShell` sidebar typography & `24px` left spacing (`EXPANDED_SIDEBAR_WIDTH = 296`), and switch `SessionListItem` overflow icon to vertical `MoreVertIcon`.
- [x] 1.4 Run `scripts:biome-check`, `scripts:syncpack-lint`, `scripts:openspec-validate`, and `CI=1 moon check --all`, then push to PR #256.

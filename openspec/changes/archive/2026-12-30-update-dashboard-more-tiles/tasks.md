# Tasks

## 1. Dashboard More Tile Layout

- [x] 1.1 Refactor `DashboardMoreScreen` (`apps/ext-wxt/components/screens/dashboard-more-screen.tsx`) to render **Settings** and **Logs** as individual outlined MUI `Card` + `CardActionArea` (`component="a"`) tiles inside a responsive CSS grid (`repeat(auto-fill, minmax(min(220px, 100%), 1fr))`), each displaying its icon badge, title, and description with hover and keyboard focus-visible states; verify TypeScript compilation via `moon run ext-wxt:compile` (or `yarn --cwd apps/ext-wxt compile`).
- [x] 1.2 Review and update `apps/ext-wxt/components/screens/dashboard-more-screen.stories.tsx` (adding a narrow-viewport story if useful to demonstrate responsive wrapping) and verify Storybook / build succeeds without warnings or errors.

## 2. Verification

- [x] 2.1 Run `moon run ext-wxt:build`, `moon run ext-wxt:test`, and `moon run scripts:biome-check` and confirm all checks pass.

## Workflow follow-up

- Archive the change with `openspec-archive-change` once implementation is complete and verified, then run `moon run scripts:openspec-validate`.

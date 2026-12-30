# Tasks

## 1. Single-Row Gemini Pill Composer

- [x] 1.1 Update `apps/ext-wxt/components/fragments/composer.tsx` to keep the pill container a single-row generous pill (`minHeight: 64`, `borderRadius: "32px"`, `pl: 3`, `pr: 1.5`, `py: 1.5`, `alignItems: "flex-end"`), replacing `expanded` with `elevated?: boolean` (soft elevation shadow only, no `112px` multi-row height), and update `apps/ext-wxt/components/fragments/composer.stories.tsx`, `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`, and `apps/ext-wxt/components/screens/chat-thread-screen.tsx` to pass `elevated={isEmptyThread}`; verify with `yarn --cwd apps/ext-wxt compile`.

## 2. Verification

- [x] 2.1 Run `moon run storybook:storybook-build`, `moon run ext-wxt:build`, `moon run ext-wxt:test --force`, and `moon run scripts:biome-check` and confirm all checks pass.

## Workflow follow-up

- Archive the change with `openspec-archive-change`, verify `moon run scripts:openspec-validate`, and push the update to PR #258.

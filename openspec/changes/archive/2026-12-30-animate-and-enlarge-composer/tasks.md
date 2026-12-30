# Tasks

## 1. Larger Expandable Composer

- [x] 1.1 Update `apps/ext-wxt/components/fragments/composer.tsx` to enlarge the pill container (`minHeight: 60`, `borderRadius: "28px"`, `1.0625rem` input, `40px` Send/Stop button) and add an `expanded?: boolean` prop (`minHeight: 112`, subtle elevation shadow, smooth `min-height`/`padding-top`/`box-shadow` transitions), plus add an `Expanded` story in `apps/ext-wxt/components/fragments/composer.stories.tsx`; verify with `yarn --cwd apps/ext-wxt compile`.

## 2. Smooth Center-to-Bottom Transitions

- [x] 2.1 Refactor `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx` and `apps/ext-wxt/components/screens/chat-thread-screen.tsx` to keep a single persistent `Composer` mounted with an animated bottom flex spacer (`flexGrow: isEmptyThread ? 1.15 : 0`) and `expanded={isEmptyThread}`, and update `apps/ext-wxt/pages/dashboard-chats-page.tsx` and `apps/ext-wxt/pages/chat-page.tsx` to keep the workspace mounted while a newly created session finishes its initial hydration; verify with `yarn --cwd apps/ext-wxt compile`.

## 3. Verification

- [x] 3.1 Run `moon run storybook:storybook-build`, `moon run ext-wxt:build`, `moon run ext-wxt:test --force`, and `moon run scripts:biome-check` and confirm all checks pass.

## Workflow follow-up

- Archive the change with `openspec-archive-change`, verify `moon run scripts:openspec-validate`, and push the update to PR #258.

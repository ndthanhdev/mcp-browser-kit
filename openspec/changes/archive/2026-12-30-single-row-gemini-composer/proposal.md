# Proposal

## Why

The empty-thread `Composer` currently expands to a tall multi-row `112px` box, whereas Gemini uses a sleek, generous single-row pill input (`~64px` tall, `32px` pill radius) with the placeholder and action button vertically centered on one row (expanding only as the user types multiple lines).

## What Changes

- **Keep `Composer` a generous single-row pill (`apps/ext-wxt/components/fragments/composer.tsx`)**:
  - Remove the `112px` multi-row expanded height so the composer stays a single-row pill (`minHeight: 64px`, `borderRadius: "32px"`, `pl: 3`, `pr: 1.5`, `py: 1.5`, `1.0625rem` input, `40px` Send/Stop button) in both empty and active threads.
  - Retain the soft elevation shadow when `elevated` (empty centered state) while keeping text and button vertically centered on one row (and growing naturally when the user enters multiple lines via `Shift+Enter`).
  - Keep the smooth center-to-bottom `flex-grow` layout transition in `DashboardChatsScreen` and `ChatThreadScreen`.
- **Storybook**:
  - Update `composer.stories.tsx` to reflect the single-row Gemini pill (`Elevated` instead of tall multi-row `Expanded`).

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `ext-wxt-dashboard`: Update `Chat composer uses a pill input with embedded action button` and `Empty threads vertically center the composer in Gemini style` so the composer stays a generous single-row Gemini-style pill (`minHeight: 64px`) across empty and active states while preserving smooth vertical positioning transitions.

## Impact

- `apps/ext-wxt/components/fragments/composer.tsx` (+ stories)
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`
- `apps/ext-wxt/components/screens/chat-thread-screen.tsx`

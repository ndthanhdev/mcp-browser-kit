# Proposal

## Why

The Gemini-style centered empty-thread composer currently jumps abruptly to the bottom when the first message is sent because the empty and active thread states render separate DOM branches (and briefly unmount into a loading screen while a newly created session hydrates). In addition, the pill `Composer` input is compact (~46px tall) compared to Gemini's more spacious, comfortable input box.

## What Changes

- **Larger, Gemini-style pill `Composer` (`apps/ext-wxt/components/fragments/composer.tsx`)**:
  - Increase base composer size (`minHeight: 60px`, `borderRadius: "28px"`, generous padding, `1.0625rem` input text, `40px` circular Send/Stop button).
  - Add an `expanded` mode for empty threads (`minHeight: 112px`, spacious top-left typing area with bottom-right action button and soft elevation shadow) that smoothly transitions to the active chat height when messages appear.
- **Smooth center-to-bottom layout transition (`DashboardChatsScreen`, `ChatThreadScreen`, `DashboardChatsPage`, `ChatPage`)**:
  - Keep a single persistent `Composer` container mounted across empty and active thread states, using a flex spacer whose `flex-grow` smoothly transitions (`theme.transitions.duration.standard` / `easeInOut`, automatically respecting `prefers-reduced-motion`) between center height and bottom-pinned placement.
  - Prevent the brief loading empty-state unmount when hydrating a newly created session right after sending the first message from a draft new chat, so the transition always plays smoothly without snapping or losing focus.
- **Storybook**:
  - Add an `Expanded` story to `composer.stories.tsx` to showcase the larger empty-thread composer state.

## Capabilities

### New Capabilities
<!-- None -->

### Modified Capabilities
- `ext-wxt-dashboard`: Update `Empty threads vertically center the composer in Gemini style` and `Chat composer uses a pill input with embedded action button` to specify the larger composer dimensions and smooth layout transition between centered empty threads and bottom-pinned active transcripts.

## Impact

- `apps/ext-wxt/components/fragments/composer.tsx` (+ stories)
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`
- `apps/ext-wxt/components/screens/chat-thread-screen.tsx`
- `apps/ext-wxt/pages/dashboard-chats-page.tsx`
- `apps/ext-wxt/pages/chat-page.tsx`

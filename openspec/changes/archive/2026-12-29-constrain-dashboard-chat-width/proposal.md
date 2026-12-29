# Proposal: Constrain Dashboard Chat View Width

## Why

In a full-tab Dashboard window, stretching chat messages across the entire viewport pushes user bubbles to the far right edge and assistant messages to the far left edge, making long transcripts harder to scan and misaligned with the centered pill composer.

## What Changes

- Add an optional `maxWidth` prop to `MessageList` (`apps/ext-wxt/components/fragments/message-list.tsx`) that centers the inner message stack while keeping the outer scroll container full-width (so wheel scrolling works in the margins and the scrollbar remains at the outer right edge).
- Constrain `MessageList`, the error `Alert`, and `Composer` in `DashboardChatsScreen` (`apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`) to a shared centered `768px` reading column (`CHAT_CONTENT_MAX_WIDTH = 768`).

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Constrain the Dashboard chat transcript and composer to a centered readable column while keeping the scroll viewport full-width.

## Impact

- `apps/ext-wxt/components/fragments/message-list.tsx`
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`

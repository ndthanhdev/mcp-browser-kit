# Proposal: Remove Sidebar/Main Divider & Main Thread Title Bar

## Why

The 1px vertical border between the Dashboard left sidebar and main pane is redundant because `background.paper` and `background.default` already provide clean surface separation. Similarly, the top thread title bar above the chat transcript duplicates the highlighted active thread in the sidebar and adds unnecessary vertical chrome.

## What Changes

- Remove `borderRight: 1, borderColor: "divider"` from the `<Box component="nav">` sidebar in `apps/ext-wxt/components/screens/dashboard-shell.tsx`.
- Remove the top thread title header bar (and unused `Typography` import) from `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Clarify that the sidebar separates from the main pane via surface contrast without a vertical divider border and that the main chat canvas omits a redundant thread title header bar.

## Impact

- `apps/ext-wxt/components/screens/dashboard-shell.tsx`
- `apps/ext-wxt/components/screens/dashboard-chats-screen.tsx`

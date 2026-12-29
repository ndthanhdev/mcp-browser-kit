# Proposal: Search Autofocus, Sidebar Scroll-to-Selected, "Threads" Heading & Confirmed Delete

## Why

Several ergonomics gaps remain in the Dashboard sidebar and search dialog:
- Opening the search modal fails to reliably focus the search input because MUI `Dialog`'s `FocusTrap` and `Fade` transition compete with the raw `autoFocus` attribute.
- Jumping to an older conversation via search or deep link does not scroll the left sidebar to keep the active thread visible.
- The thread history list lacks a clear `"Threads"` section heading.
- Having a direct single-click trash icon on each thread row invites accidental permanent deletions and leaves no room for additional thread actions.

## What Changes

- **Search Modal Autofocus (`ConversationSearchDialog`)**: Focus the search input via `inputRef` in both `slotProps.transition.onEntered` and an open `requestAnimationFrame` effect, and scroll the highlighted result into view on `ArrowUp`/`ArrowDown`.
- **3-Dots Popover Menu & Delete Confirmation (`SessionListItem`)**: Replace the direct delete icon with a 3-dots (`MoreHorizIcon`) overflow button that opens an MUI `Menu` containing **Delete**, which then opens a `"Delete thread?"` confirmation `Dialog` before calling `onDelete`. Also set `aria-current="page"` on the active row.
- **"Threads" Heading & Scroll-to-Selected (`DashboardShell`)**: Add a `"Threads"` section heading above the scrollable history list and auto-scroll the active `[aria-current="page"]` thread into view (`block: "nearest"`) whenever the active thread changes or the sidebar expands.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Require search modal input autofocus, the `"Threads"` section label, auto-scrolling the sidebar to the active thread, and confirmed thread deletion via a 3-dots popover menu.

## Impact

- `apps/ext-wxt/components/fragments/conversation-search-dialog.tsx`
- `apps/ext-wxt/components/fragments/session-list-item.tsx` (+ story)
- `apps/ext-wxt/components/screens/dashboard-shell.tsx`

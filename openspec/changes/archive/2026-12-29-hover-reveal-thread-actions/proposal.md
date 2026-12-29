# Proposal: Show 3-Dots Thread Actions Only on Hover

## Why

Displaying the 3-dots (`⋯`) overflow button permanently on every thread row adds repetitive visual clutter to the sidebar thread list. Revealing it smoothly on row hover, keyboard `:focus-within`, or while its popover menu is open keeps the list calm and scannable.

## What Changes

- Hide the `.thread-actions-button` in `SessionListItem` by default (`opacity: 0`) and transition it to `opacity: 1` on row hover, `:focus-within`, while its menu is open, and on touch-only devices (`@media (hover: none)`).

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Clarify that the 3-dots thread actions button reveals on hover/focus (and remains visible while its popover menu is open).

## Impact

- `apps/ext-wxt/components/fragments/session-list-item.tsx`

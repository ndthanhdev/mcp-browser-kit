# Proposal

## Why

When a user opens or switches to one of MCP Browser Kit's own extension pages (such as the full-tab Dashboard at `dashboard.html`), the extension's browser sidepanel remains visible alongside the page. Because the Dashboard already provides the full chat and settings interface, keeping the sidepanel open on our own extension pages is redundant and wastes viewport space.

## What Changes

- **Chromium (MV3 `sidePanel`):** Automatically disable and hide the extension's sidepanel on any browser tab displaying one of this extension's own pages (`chrome-extension://<this-extension-id>/*`), while keeping the global sidepanel enabled on all other tabs and re-enabling a tab if it later navigates away from an extension page.
- **Firefox (MV2 `sidebarAction`, best-effort):** Because Firefox's `sidebarAction` is window-scoped and `sidebarAction.close()` requires a user gesture (so it cannot auto-hide purely on tab switches), close the sidebar when the user clicks the Dashboard button in the sidepanel, and skip toggling the sidebar open from the toolbar action button while the active tab is one of this extension's own pages.
- **Unit tests:** Add Vitest unit tests covering URL matching and Chromium/Firefox sidepanel visibility orchestration in `apps/ext-wxt`.

## Capabilities

### New Capabilities

<!-- None -->

### Modified Capabilities

- `ext-wxt-dashboard`: Add requirement that the extension's sidepanel is hidden on this extension's own pages (per-tab automatic hiding on Chromium; best-effort close on Dashboard open and toolbar-click suppression on Firefox).

## Impact

- `apps/ext-wxt/entrypoints/background.ts`: Register tab lifecycle listeners (`onCreated`, `onUpdated`, `onActivated`) and startup reconciliation for Chromium `sidePanel.setOptions`, and guard Firefox `sidebarAction.toggle()` on active tab URL.
- `apps/ext-wxt/utils/sidepanel-visibility.ts` (new): Pure URL matching and browser-API controller for hiding/restoring the sidepanel on extension pages, with unit tests in `apps/ext-wxt/utils/sidepanel-visibility.test.ts`.
- `apps/ext-wxt/utils/open-dashboard.ts`: Trigger best-effort Firefox `sidebarAction.close()` inside the Dashboard click user gesture (and pre-disable the Chromium sidepanel on the target Dashboard tab to avoid flicker).
- No new manifest permissions required (`tabs` and `sidePanel` / `sidebar_action` are already configured).

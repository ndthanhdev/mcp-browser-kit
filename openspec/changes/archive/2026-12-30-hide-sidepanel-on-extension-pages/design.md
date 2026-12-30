# Design

## Context

See `proposal.md` for motivation and scope, and `specs/ext-wxt-dashboard/spec.md` for required behavior.

Today in `apps/ext-wxt`:
- WXT emits a global sidepanel declaration (`side_panel.default_path: "sidepanel.html"` on Chromium MV3; `sidebar_action.default_panel: "sidepanel.html"` on Firefox MV2).
- `entrypoints/background.ts` enables `sidePanel.setPanelBehavior({ openPanelOnActionClick: true })` on Chromium and registers a `browserAction.onClicked` / `action.onClicked` listener calling `sidebarAction.toggle()` on Firefox.
- `utils/open-dashboard.ts` runs inside the sidepanel document (`pages/chat-page.tsx`) and calls `browser.tabs.query` / `tabs.update` / `windows.update` / `tabs.create`.
- `manifest-permissions.ts` already grants `"tabs"`, so `tab.url` and `tab.pendingUrl` are readable without adding permissions.

## Goals / Non-Goals

**Goals:**
- Keep the global sidepanel working seamlessly across normal tabs on Chromium while hiding it on any tab showing one of this extension's own pages.
- Re-enable a tab cleanly if it navigates away from an own extension page to a normal page, even across MV3 service worker restarts.
- Provide gesture-safe best-effort hiding on Firefox (close sidebar on Dashboard click; close/suppress on toolbar click while on an own extension page).
- Avoid sidepanel teardown racing with Dashboard tab activation/window focusing.
- Keep all decision logic cleanly unit-testable under Vitest without requiring a live browser.

**Non-Goals:**
- Hiding the sidepanel on other extensions' pages (`chrome-extension://<other-id>/*`) or browser internal pages (`chrome://`, `about:`).
- Auto-closing Firefox's sidebar on arbitrary tab switches without a user gesture (blocked by Firefox's `sidebarAction.close()` user-input constraint).
- Removing `side_panel.default_path` from the manifest (which would break global sidepanel persistence across normal tabs).

## Decisions

### 1. Match own extension pages by `browser.runtime.getURL("/")` prefix

A URL is considered one of this extension's own pages iff it starts with `browser.runtime.getURL("/")` (e.g. `chrome-extension://<this-id>/` or `moz-extension://<this-id>/`).

- **Why:** Trailing `/` guarantees exact origin matching (cannot false-match another extension ID or non-extension scheme), automatically covers `dashboard.html` (with any hash/query) and any future extension pages, and works identically on Chromium and Firefox.
- **Alternative considered:** Matching only `dashboard.html` or matching any `chrome-extension://` prefix. Rejected per user scope decision.

### 2. Preserve global `default_path` on Chromium, actively close on extension tabs, and guard toolbar clicks

Keep WXT's manifest `side_panel.default_path = "sidepanel.html"` so normal tabs share the global sidepanel seamlessly across tab switches. Because Chromium does **not** automatically hide an already-open global sidepanel when only `sidePanel.setOptions({ tabId, enabled: false })` is called (and `openPanelOnActionClick: true` still opens the global sidepanel on that tab):

- Set `sidePanel.setPanelBehavior({ openPanelOnActionClick: false })` and handle toolbar clicks synchronously in `action.onClicked`: ignore/close on own extension pages, and toggle (`sidePanel.open` / `sidePanel.close` tracked via `onOpened` / `onClosed`) on normal pages.
- Whenever an **active** tab in a window shows an own extension page, call both `sidePanel.setOptions({ tabId, enabled: false })` and `sidePanel.close({ windowId })` (Chrome 141+, no user gesture required), falling back to a `mbk.sidepanel.close` message handled by `entrypoints/sidepanel/main.tsx` (`window.close()`) on older Chromium builds.
- Do **not** call `sidePanel.setOptions({ tabId, enabled: true, ... })` on normal tabs that were never disabled; only re-enable tabs whose current tab option reports `enabled === false` (via `sidePanel.getOptions({ tabId })`, falling back to an in-memory `Set<number>`).
- **Alternative considered:** Removing `default_path` and managing every tab via `setOptions({ tabId, enabled: true/false })`. Rejected because it breaks cross-tab global sidepanel continuity across normal web tabs.

### 3. Reconcile Chromium tabs across creation, update, activation, and background startup

Create a dedicated helper module `apps/ext-wxt/utils/sidepanel-visibility.ts` wired synchronously in `defineBackground.main()` (required in MV3 so Chrome wakes the service worker for tab events):
- `tabs.onCreated`: inspect `tab.pendingUrl ?? tab.url` and disable immediately if own extension page (minimizes flicker when opening Dashboard).
- `tabs.onUpdated`: inspect `changeInfo.url ?? tab.url ?? tab.pendingUrl` when URL/navigation changes; disable on own extension page, or re-enable if previously disabled and now on a non-extension URL.
- `tabs.onActivated`: fetch the active tab via `tabs.get(tabId)` and reconcile (catches tabs created before worker startup or without an initial URL).
- Startup pass: call `tabs.query({})` once on background init to disable any already-open own extension tabs.
- Ignore missing/empty URLs (do not mutate sidepanel state during transient states) and swallow transient "No tab with id" errors when tabs close mid-flight.

### 4. Synchronously inspect `tab.url` in Firefox toolbar click handler

In Firefox's `toolbarButton.onClicked.addListener((tab) => ...)`, check `isOwnExtensionPage(tab.url, extensionBaseUrl)` synchronously using the `tab` parameter passed by WebExtensions:
- If own extension page: call `sidebarAction.close?.()` (if open, closes it; if closed, stays closed) instead of `sidebarAction.toggle()`.
- Otherwise: call `sidebarAction.toggle()` as before.

- **Why:** Reading `tab.url` synchronously preserves Firefox's user-gesture requirement for `sidebarAction.close()` / `sidebarAction.toggle()`, whereas `await browser.tabs.query(...)` before calling `sidebarAction` can lose the user gesture.

### 5. Delegate Dashboard tab opening to background so closing/hiding the sidepanel cannot abort it

When the user clicks the Dashboard icon in `ChatThreadScreen` (`utils/open-dashboard.ts`):
- On Firefox: synchronously invoke `sidebarAction.close?.()` inside the click handler (preserving the user gesture) and send a fire-and-forget runtime message (`{ type: "mbk.dashboard.open", hash }`) to the background script to execute `openDashboardTab(hash)`.
- On Chromium: send the same `{ type: "mbk.dashboard.open", hash }` message to the background script, which pre-disables the sidepanel on the existing/new Dashboard tab and activates + focuses its window without risking sidepanel unload aborting `windows.update`.
- Register the `browser.runtime.onMessage` handler synchronously in `defineBackground.main()`. Keep `openDashboardTab` exported in `utils/open-dashboard.ts` for direct unit testing and fallback if called outside a UI context.

## Risks / Trade-offs

- **[Risk] Brief flicker when opening a brand-new Dashboard tab on Chromium** → Mitigation: Pre-disable the sidepanel in `openDashboardTab` (when reusing a tab, before `tabs.update({ active: true })`; when creating a tab, create/disable via `tabs.onCreated` inspecting `pendingUrl`).
- **[Risk] Firefox cannot auto-hide the sidebar when switching to an already-open Dashboard tab via the browser tab bar** → Mitigation: Accepted platform constraint of Firefox's `sidebarAction` API; mitigated on the primary entry flows (Dashboard button click and toolbar icon click).
- **[Risk] Tab closes between event dispatch and async `tabs.get` / `sidePanel.setOptions`** → Mitigation: Catch and ignore per-tab errors cleanly so background listeners never throw unhandled rejections.
- **[Risk] Local `ToolbarApis` type declarations in `background.ts` drifting from `@wxt-dev/browser`** → Mitigation: Centralize the minimal `SidepanelVisibilityApis` / `ToolbarApis` interfaces inside `utils/sidepanel-visibility.ts` (including `sidePanel.setOptions`, `sidePanel.getOptions`, and `sidebarAction.close`) so background and unit tests share one typed contract.

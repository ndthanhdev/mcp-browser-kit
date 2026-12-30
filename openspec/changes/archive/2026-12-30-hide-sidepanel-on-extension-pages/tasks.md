# Tasks

## 1. Sidepanel visibility controller and unit tests

- [x] 1.1 Create `apps/ext-wxt/utils/sidepanel-visibility.ts` with `isOwnExtensionPage(url, extensionBaseUrl)`, typed Chromium `sidePanel` (`setPanelBehavior`, `setOptions`, `getOptions`) and Firefox `sidebarAction` (`toggle`, `close`) interfaces, Chromium per-tab sync (`syncTabSidepanel`, `reconcileExistingTabs`, `registerSidepanelVisibility`), and Firefox toolbar-click guard; verify `yarn --cwd apps/ext-wxt compile` succeeds.
- [x] 1.2 Add unit tests in `apps/ext-wxt/utils/sidepanel-visibility.test.ts` covering URL matching (own extension pages with hashes/queries vs other extensions' pages vs normal URLs vs empty/undefined URLs), Chromium disable/restore without touching normal tabs, MV3 restart recovery via `getOptions`, transient tab-closed error tolerance, and Firefox toolbar click behavior (toggle on normal tabs, close/suppress on own extension pages); verify `moon run ext-wxt:test` passes.

## 2. Dashboard open delegation and background wiring

- [x] 2.1 Update `apps/ext-wxt/utils/open-dashboard.ts` to export the `mbk.dashboard.open` message contract and `openDashboardTab(hash, api?)` (pre-disabling Chromium sidepanel on reused Dashboard tabs before activation), and have `openDashboard(hash)` dispatch to background while synchronously calling Firefox `sidebarAction.close?.()` inside the click gesture; add unit tests in `apps/ext-wxt/utils/open-dashboard.test.ts` and verify `moon run ext-wxt:test` passes.
- [x] 2.2 Wire `registerSidepanelVisibility` and the `mbk.dashboard.open` `runtime.onMessage` handler synchronously in `apps/ext-wxt/entrypoints/background.ts` (replacing the inline `openSidepanelOnActionClick` helper); verify `moon run ext-wxt:build` builds both Chrome MV3 and Firefox MV2 bundles without errors.

## 3. Integration verification

- [x] 3.1 Run `moon run ext-wxt:test`, `moon run ext-wxt:build`, `moon run scripts:biome-check`, and `yarn openspec validate hide-sidepanel-on-extension-pages` and confirm all pass cleanly.
- [x] 3.2 Manually verify in Chromium (loaded extension): opening/switching to `dashboard.html` hides the sidepanel, switching back to a normal web tab shows it again, navigating the Dashboard tab to a normal URL restores the sidepanel, and clicking the toolbar icon on `dashboard.html` does not open the sidepanel.

## Workflow follow-up

- Archive the `hide-sidepanel-on-extension-pages` change with `openspec-archive-change` once implementation and verification are complete, then run `moon run scripts:openspec-validate`.

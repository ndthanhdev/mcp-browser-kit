# Spec Delta

## ADDED Requirements

### Requirement: Sidepanel is hidden on this extension's own pages

The WXT extension SHALL hide its sidepanel on tabs displaying this extension's own pages while keeping it available on regular pages and other extensions' pages. On Chromium, it SHALL disable the sidepanel per tab on its own pages and re-enable it when navigating away. On Firefox, where closing requires a user gesture, it SHALL close the sidebar on Dashboard click and suppress opening via the toolbar icon on its own pages.

#### Scenario: Switching to or opening the Dashboard hides the sidepanel on Chromium
- **GIVEN** the sidepanel is open on a regular web page tab in Chromium
- **WHEN** the user opens the Dashboard or switches to a tab displaying one of this extension's own pages
- **THEN** the sidepanel is disabled and hidden on that tab
- **AND** switching back to the regular web page tab keeps the sidepanel available

#### Scenario: Navigating an extension tab to a normal web page restores the sidepanel on Chromium
- **GIVEN** a tab in Chromium is displaying one of this extension's own pages with the sidepanel disabled
- **WHEN** the user navigates that same tab to a regular web page URL
- **THEN** the sidepanel is re-enabled for that tab

#### Scenario: Toolbar action click on an extension page does not open the sidepanel
- **GIVEN** the active tab is displaying one of this extension's own pages
- **WHEN** the user clicks the extension toolbar icon
- **THEN** the sidepanel does not open on that tab (and on Firefox, closes if currently open)

#### Scenario: Clicking Dashboard from the sidepanel closes the sidebar on Firefox
- **GIVEN** the sidebar is open on Firefox
- **WHEN** the user clicks the Dashboard button in the sidepanel
- **THEN** the Dashboard tab opens or focuses and the Firefox sidebar closes

#### Scenario: Other extensions' pages keep the sidepanel available
- **GIVEN** the user is viewing a page belonging to a different browser extension
- **WHEN** the tab is active
- **THEN** this extension does not disable its sidepanel for that tab

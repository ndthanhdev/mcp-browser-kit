# Spec Delta

## MODIFIED Requirements

### Requirement: Dashboard More page lists Settings and Logs

Clicking the **More** entry in the Dashboard left sidebar SHALL navigate to `#/more`, displaying a hub page that renders **Settings** (linking to `#/settings/provider`) and **Logs** (linking to `#/logs`) as individual clickable tiles in a responsive grid. Each tile SHALL display its icon, title, and description.

#### Scenario: Opening More shows Settings and Logs
- **WHEN** the user clicks More in the Dashboard left sidebar
- **THEN** the main pane navigates to `#/more` and displays **Settings** and **Logs** as individual clickable tiles in a responsive grid, each showing an icon, title, and description
- **AND** clicking the **Settings** tile navigates to `#/settings/provider` and clicking the **Logs** tile navigates to `#/logs`

#### Scenario: Tile grid adapts to viewport width
- **GIVEN** the Dashboard More page is open
- **WHEN** the viewport is wide enough for multiple tile columns or resized narrower
- **THEN** tiles arrange into multiple columns on wide viewports and wrap cleanly into fewer columns on narrower viewports without horizontal overflow

# Spec Delta: ext-wxt-dashboard

## MODIFIED Requirements

### Requirement: Dashboard left sidebar layout, collapse, and search

The Dashboard left sidebar SHALL render a header with brand icon/title and Search and Collapse buttons, top-section New chat and More entries, a "Threads" heading above a scrollable thread list that auto-scrolls to the selected thread, and a bottom-pinned Settings bar with an upward shadow. Collapsing SHALL switch to a narrow icon rail where hovering the brand icon reveals Expand, and Search (`Cmd/Ctrl+K`) SHALL open an auto-focused modal dialog.

#### Scenario: Expanded sidebar displays the unified layout
- **GIVEN** the Dashboard is open with the sidebar expanded
- **WHEN** the user views the left sidebar
- **THEN** the top row shows the brand icon and title on the left and Search and Collapse buttons on the right without a divider between them
- **AND** below it appear left-aligned New chat and More entries separated by spacing, a "Threads" section heading above the scrollable chat history list, and Settings pinned at the bottom with a soft upward shadow transition

#### Scenario: Collapsing switches to a narrow icon rail
- **GIVEN** the Dashboard sidebar is expanded
- **WHEN** the user clicks the Collapse sidebar button
- **THEN** the sidebar collapses to a narrow icon rail showing the brand icon at the top alongside Search, New chat, More, and bottom-pinned Settings icons
- **AND** hovering or focusing the top brand icon swaps it to the expand icon, and clicking it restores the full sidebar with chat history

#### Scenario: Modal search dialog filters and jumps to a conversation
- **GIVEN** one or more persisted conversations exist
- **WHEN** the user clicks the Search button or presses `Cmd/Ctrl+K`
- **THEN** a modal search dialog opens with its search input immediately focused so typing filters matching conversations
- **AND** selecting a result navigates to that conversation, closes the dialog, and scrolls the left sidebar to the selected thread

## ADDED Requirements

### Requirement: Dashboard More page lists Settings and Logs

Clicking the **More** entry in the Dashboard left sidebar SHALL navigate to `#/more`, displaying a hub page listing **Settings** (linking to `#/settings/provider`) and **Logs** (linking to `#/logs`).

#### Scenario: Opening More shows Settings and Logs
- **WHEN** the user clicks More in the Dashboard left sidebar
- **THEN** the main pane navigates to `#/more` and displays entries for **Settings** and **Logs**
- **AND** clicking **Settings** navigates to `#/settings/provider` and clicking **Logs** navigates to `#/logs`

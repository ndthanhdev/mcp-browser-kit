# Spec Delta: ext-wxt-dashboard

## MODIFIED Requirements

### Requirement: Dashboard left sidebar layout, collapse, and search

The Dashboard left sidebar SHALL render a header with brand icon/title and Search and Collapse buttons, a left-aligned New chat button separated by vertical spacing from a flex-growing chat history list, and a bottom-pinned Settings bar separated by a soft upward shadow transition. Collapsing SHALL switch to a narrow icon rail where hovering the brand icon reveals Expand, and Search (`Cmd/Ctrl+K`) SHALL open a modal dialog.

#### Scenario: Expanded sidebar displays the unified layout
- **GIVEN** the Dashboard is open with the sidebar expanded
- **WHEN** the user views the left sidebar
- **THEN** the top row shows the brand icon and title on the left and Search and Collapse buttons on the right without a divider between them
- **AND** below it appear a left-aligned New chat button separated by spacing, the scrollable chat history list, and Settings pinned at the bottom with a soft upward shadow transition

#### Scenario: Collapsing switches to a narrow icon rail
- **GIVEN** the Dashboard sidebar is expanded
- **WHEN** the user clicks the Collapse sidebar button
- **THEN** the sidebar collapses to a narrow icon rail showing the brand icon at the top alongside Search, New chat, and bottom-pinned Settings icons
- **AND** hovering or focusing the top brand icon swaps it to the expand icon, and clicking it restores the full sidebar with chat history

#### Scenario: Modal search dialog filters and jumps to a conversation
- **GIVEN** one or more persisted conversations exist
- **WHEN** the user clicks the Search button or presses `Cmd/Ctrl+K` and types a query
- **THEN** a modal search dialog displays matching conversations
- **AND** selecting a result navigates to that conversation and closes the dialog

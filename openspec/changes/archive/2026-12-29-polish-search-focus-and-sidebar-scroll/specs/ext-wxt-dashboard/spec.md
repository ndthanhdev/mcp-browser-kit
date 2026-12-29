# Spec Delta: ext-wxt-dashboard

## MODIFIED Requirements

### Requirement: Dashboard left sidebar layout, collapse, and search

The Dashboard left sidebar SHALL render a header with brand icon/title and Search and Collapse buttons, a left-aligned New chat button, a "Threads" section heading above a flex-growing scrollable thread list that auto-scrolls to the selected thread, and a bottom-pinned Settings bar with an upward shadow transition. Collapsing SHALL switch to a narrow icon rail where hovering the brand icon reveals Expand, and Search (`Cmd/Ctrl+K`) SHALL open a modal dialog with its search input auto-focused.

#### Scenario: Expanded sidebar displays the unified layout
- **GIVEN** the Dashboard is open with the sidebar expanded
- **WHEN** the user views the left sidebar
- **THEN** the top row shows the brand icon and title on the left and Search and Collapse buttons on the right without a divider between them
- **AND** below it appear a left-aligned New chat button separated by spacing, a "Threads" section heading above the scrollable chat history list, and Settings pinned at the bottom with a soft upward shadow transition

#### Scenario: Collapsing switches to a narrow icon rail
- **GIVEN** the Dashboard sidebar is expanded
- **WHEN** the user clicks the Collapse sidebar button
- **THEN** the sidebar collapses to a narrow icon rail showing the brand icon at the top alongside Search, New chat, and bottom-pinned Settings icons
- **AND** hovering or focusing the top brand icon swaps it to the expand icon, and clicking it restores the full sidebar with chat history

#### Scenario: Modal search dialog filters and jumps to a conversation
- **GIVEN** one or more persisted conversations exist
- **WHEN** the user clicks the Search button or presses `Cmd/Ctrl+K`
- **THEN** a modal search dialog opens with its search input immediately focused so typing filters matching conversations
- **AND** selecting a result navigates to that conversation, closes the dialog, and scrolls the left sidebar to the selected thread

### Requirement: Dashboard provides interactive Chat History

The Dashboard web page SHALL display persisted chat history in its left sidebar (sorted newest first, supporting creating a new chat and deleting a thread via a 3-dots overflow menu with confirmation) and render the selected session in an interactive single-pane chat thread view (`#/chats` and `#/chats/:sessionId`) where the user can view transcripts, send messages, and stop running turns in real time.

#### Scenario: Viewing and continuing a persisted chat on the Dashboard
- **GIVEN** one or more agent chat sessions exist
- **WHEN** the user selects a session from the Dashboard left sidebar
- **THEN** the main pane displays the session's transcript alongside the interactive composer
- **AND** sending a message drives the agent on that session and streams progress live

#### Scenario: Deleting a chat from Chat History
- **WHEN** the user clicks the 3-dots actions button on a thread in the Dashboard left sidebar, selects Delete, and confirms in the confirmation dialog
- **THEN** the session is ended and removed from both the sidebar list and persistent storage

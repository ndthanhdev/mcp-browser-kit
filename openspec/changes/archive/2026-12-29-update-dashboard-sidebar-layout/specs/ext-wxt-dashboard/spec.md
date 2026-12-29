# Spec Delta: ext-wxt-dashboard

## ADDED Requirements

### Requirement: Dashboard left sidebar layout, collapse, and search

The Dashboard left sidebar SHALL render a top bar with the brand icon on the left and Search and Collapse/Expand buttons on the right, a New conversation action, a divider, a flex-growing scrollable chat history list, and a bottom-pinned Settings link. Collapsing the sidebar SHALL switch it to a narrow icon rail, and activating Search (or `Cmd/Ctrl+K`) SHALL open a modal conversation search dialog.

#### Scenario: Expanded sidebar displays the unified layout
- **GIVEN** the Dashboard is open with the sidebar expanded
- **WHEN** the user views the left sidebar
- **THEN** the top row shows the brand icon on the left and Search and Collapse buttons on the right
- **AND** below it appear New conversation, a divider, the scrollable chat history list, and Settings pinned at the bottom

#### Scenario: Collapsing switches to a narrow icon rail
- **GIVEN** the Dashboard sidebar is expanded
- **WHEN** the user clicks the Collapse sidebar button
- **THEN** the sidebar collapses to a narrow icon rail showing Expand, Search, New conversation, and Settings icons
- **AND** clicking Expand restores the full sidebar with chat history

#### Scenario: Modal search dialog filters and jumps to a conversation
- **GIVEN** one or more persisted conversations exist
- **WHEN** the user clicks the Search button or presses `Cmd/Ctrl+K` and types a query
- **THEN** a modal search dialog displays matching conversations
- **AND** selecting a result navigates to that conversation and closes the dialog

## MODIFIED Requirements

### Requirement: Dashboard provides interactive Chat History

The Dashboard web page SHALL display persisted chat history in its left sidebar (sorted newest first, supporting creating a new conversation and deleting a chat) and render the selected session in an interactive single-pane chat thread view (`#/chats` and `#/chats/:sessionId`) where the user can view transcripts, send messages, and stop running turns in real time.

#### Scenario: Viewing and continuing a persisted chat on the Dashboard
- **GIVEN** one or more agent chat sessions exist
- **WHEN** the user selects a session from the Dashboard left sidebar
- **THEN** the main pane displays the session's transcript alongside the interactive composer
- **AND** sending a message drives the agent on that session and streams progress live

#### Scenario: Deleting a chat from Chat History
- **WHEN** the user clicks Delete on a session in the Dashboard left sidebar
- **THEN** the session is ended and removed from both the sidebar list and persistent storage

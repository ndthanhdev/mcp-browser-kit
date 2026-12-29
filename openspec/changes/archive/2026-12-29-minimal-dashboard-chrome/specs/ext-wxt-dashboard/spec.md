# Spec Delta: ext-wxt-dashboard

## MODIFIED Requirements

### Requirement: Dashboard provides interactive Chat History

The Dashboard web page SHALL display persisted chat history in its left sidebar (separated from the main pane by surface contrast without a vertical divider, sorted newest first, supporting creating a new chat and deleting a thread via a hover-revealed 3-dots overflow menu with confirmation) and render the selected session in a headerless single-pane chat view (`#/chats` and `#/chats/:sessionId`) whose transcript and composer are centered within a readable column width.

#### Scenario: Viewing and continuing a persisted chat on the Dashboard
- **GIVEN** one or more agent chat sessions exist
- **WHEN** the user selects a session from the Dashboard left sidebar
- **THEN** the main pane displays the session's transcript and interactive composer centered within a constrained readable width without a redundant thread title header bar
- **AND** sending a message drives the agent on that session and streams progress live

#### Scenario: Deleting a chat from Chat History
- **WHEN** the user hovers or focuses a thread in the Dashboard left sidebar, clicks the revealed 3-dots actions button, selects Delete, and confirms in the confirmation dialog
- **THEN** the session is ended and removed from both the sidebar list and persistent storage

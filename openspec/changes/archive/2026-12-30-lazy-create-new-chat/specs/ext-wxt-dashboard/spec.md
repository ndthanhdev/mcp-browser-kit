# Spec Delta

## ADDED Requirements

### Requirement: New chat creates a session lazily on first message

Starting a new chat in the Dashboard or sidepanel SHALL open a blank draft composer without creating or persisting an agent session. A session SHALL be created and listed in chat history only when the user sends the first non-empty message from that draft composer.

#### Scenario: Repeated clicks on New chat in the Dashboard do not create empty threads
- **GIVEN** the Dashboard is open
- **WHEN** the user clicks **New chat** one or more times in a row (from the expanded sidebar, collapsed icon rail, or search dialog)
- **THEN** the main pane displays the blank chat composer at `#/chats`
- **AND** no new empty thread is created in the sidebar or persisted to storage

#### Scenario: Starting a new chat in the sidepanel does not create an empty thread
- **GIVEN** the sidepanel is open on the chats list (`#/chats`) or opened at `#/` with no existing sessions
- **WHEN** the user clicks **New chat** (including repeated clicks) or lands on `#/` with empty history
- **THEN** the sidepanel displays a blank chat composer titled `"New chat"` (at `#/chats/new` when triggered explicitly)
- **AND** no new empty session is created in the chats list or persisted to storage

#### Scenario: Sending the first message from a new chat creates and opens the thread
- **GIVEN** the user is viewing a blank new-chat composer in the Dashboard or sidepanel
- **WHEN** the user enters a message and submits it
- **THEN** a new session is created with that first message submitted, the view navigates to `#/chats/:sessionId`, and the thread appears in chat history with its derived title and live agent progress

#### Scenario: Failed first message does not leave an empty thread
- **GIVEN** the user is viewing a blank new-chat composer in the Dashboard or sidepanel
- **WHEN** submitting the first message fails before the agent accepts the turn
- **THEN** no orphaned empty session remains in chat history, the user's draft text is preserved for retry, and an error banner is displayed

#### Scenario: Opening the sidepanel with existing history resumes the newest chat
- **GIVEN** one or more persisted sessions exist
- **WHEN** the user opens the sidepanel at `#/`
- **THEN** the sidepanel redirects to the newest session at `#/chats/:sessionId` without creating a new session

### Requirement: Empty threads vertically center the composer in Gemini style

When a chat thread in the Dashboard or sidepanel has no messages (including a draft new chat or an existing empty session), the chat pane SHALL vertically center the greeting prompt and pill `Composer` at the center height of the viewport. Once messages exist in the thread, the chat pane SHALL display the scrollable transcript above the bottom-pinned `Composer`.

#### Scenario: Empty thread centers the composer vertically
- **GIVEN** the user opens a blank new chat or an existing thread with no messages in the Dashboard or sidepanel
- **WHEN** the chat pane renders
- **THEN** the prompt heading and pill `Composer` are centered vertically within the chat pane instead of pinned to the bottom edge

#### Scenario: Sending a message transitions to transcript with bottom-pinned composer
- **GIVEN** an empty thread with the vertically centered composer
- **WHEN** the user sends a message and transcript items appear
- **THEN** the transcript occupies the scrollable main area and the pill `Composer` anchors to the bottom of the chat pane

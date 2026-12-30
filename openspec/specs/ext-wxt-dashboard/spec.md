# ext-wxt-dashboard Specification

## Purpose

Defines the WXT extension's full-tab Dashboard web page, its interactive Chat History and categorized Settings views, and how the sidepanel opens it.

## Requirements

### Requirement: Sidepanel opens the Dashboard web page

The sidepanel `ChatThreadScreen` toolbar SHALL display a Dashboard icon button (`aria-label="Dashboard"`) in place of the Settings icon button. Clicking it SHALL open the extension's `dashboard.html` page in a browser tab, reusing and focusing an existing `dashboard.html` tab when one is already open.

#### Scenario: Clicking Dashboard icon opens a new tab when none is open
- **GIVEN** no browser tab is open to `dashboard.html`
- **WHEN** the user clicks the Dashboard icon in the sidepanel
- **THEN** the extension opens `dashboard.html` in a new active tab

#### Scenario: Clicking Dashboard icon focuses an existing tab
- **GIVEN** a browser tab is already open to `dashboard.html`
- **WHEN** the user clicks the Dashboard icon in the sidepanel
- **THEN** the extension activates and focuses the existing `dashboard.html` tab instead of opening a duplicate

### Requirement: Sidepanel removes the legacy settings route

The sidepanel router SHALL NOT expose a `/settings` route; Settings SHALL live exclusively on the Dashboard web page.

#### Scenario: Sidepanel has no settings route
- **WHEN** the sidepanel is rendered
- **THEN** its toolbar has no Settings link and `#/settings` is not a valid sidepanel route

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

### Requirement: Chat composer uses a pill input with embedded action button

The shared chat `Composer` SHALL render a spacious rounded pill container (`minHeight` at least `60px` in active chats and taller in its expanded empty-thread state) containing a borderless multiline text input alongside an embedded `40px` circular Send button (replaced by a circular Stop button while a turn is running).

#### Scenario: Sending or stopping a turn from the pill composer
- **GIVEN** a chat thread is open in the Dashboard or sidepanel
- **WHEN** the user types a message inside the pill input
- **THEN** the embedded circular Send button becomes enabled and submits on click or Enter
- **AND** while the agent turn is running, an embedded circular Stop button replaces Send

### Requirement: Assistant messages render without a bubble container

In chat transcripts across the Dashboard and sidepanel, user messages SHALL render in right-aligned rounded bubbles while assistant (agent) responses SHALL render directly on the background canvas at full column width without a bubble border or background fill.

#### Scenario: User and assistant messages render with distinct styles
- **GIVEN** a chat thread contains both user and assistant messages
- **WHEN** the transcript is rendered
- **THEN** user messages appear inside right-aligned filled bubbles
- **AND** assistant responses render as unboxed markdown prose across the full width of the chat column

### Requirement: App uses a larger Gemini-style typography scale

The shared theme (`MbkThemeProvider`) and Dashboard components SHALL use a readable Gemini-inspired typography scale with `16px` (`1rem`) chat prose (`lineHeight: 1.65`), `16px` composer input and sidebar labels, hierarchical markdown headings, and proportionally scaled captions and buttons.

#### Scenario: Chat messages and UI controls use the enlarged readable scale
- **GIVEN** the Dashboard or sidepanel is rendered inside `MbkThemeProvider`
- **WHEN** the user views chat messages, sidebar navigation, and the composer
- **THEN** chat prose, composer input, and sidebar items render at `16px` (`1rem`) with generous line height and clear markdown heading hierarchy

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

### Requirement: Dashboard organizes Settings by category starting with Provider

The Dashboard web page SHALL include a **Settings** section (`#/settings` redirecting to `#/settings/provider`, and `#/settings/:category`) organized into a category list and an active category panel. Initially, the Settings categories list SHALL contain one category: **Provider**, which exposes model selection and OpenAI-compatible API connection management (add, test, edit, remove).

#### Scenario: Opening Settings shows the Provider category
- **WHEN** the user navigates to Settings on the Dashboard
- **THEN** the Settings category sidebar lists **Provider** as the active category
- **AND** the content pane displays Model selection, configured Connections, and the Add a connection form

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

When a chat thread in the Dashboard or sidepanel has no messages, the chat pane SHALL vertically center the greeting prompt and an expanded pill `Composer`. Switching between an empty thread and an active transcript SHALL keep the `Composer` mounted and smoothly animate its vertical position and height using the theme's standard motion timing.

#### Scenario: Empty thread centers the composer vertically
- **GIVEN** the user opens a blank new chat or an existing thread with no messages in the Dashboard or sidepanel
- **WHEN** the chat pane renders
- **THEN** the prompt heading and expanded pill `Composer` are centered vertically within the chat pane instead of pinned to the bottom edge

#### Scenario: Sending a message transitions to transcript with bottom-pinned composer
- **GIVEN** an empty thread with the vertically centered composer
- **WHEN** the user sends a message and transcript items appear
- **THEN** the same mounted pill `Composer` smoothly glides from center height to the bottom of the chat pane and contracts to its active chat height while the scrollable transcript occupies the main area above it

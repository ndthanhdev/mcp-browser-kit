# ext-wxt-dashboard Specification

## Purpose

Defines the WXT extension's full-tab Dashboard web page, its interactive Chat History and categorized Settings views, and how the sidepanel opens it.

## ADDED Requirements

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

### Requirement: Dashboard provides interactive Chat History

The Dashboard web page SHALL include a **Chat History** section (`#/chats` and `#/chats/:sessionId`) with a session list pane (sorted newest first, supporting creating a new chat and deleting a chat) and an interactive chat thread pane where the user can view transcripts, send messages, and stop running turns in real time.

#### Scenario: Viewing and continuing a persisted chat on the Dashboard
- **GIVEN** one or more agent chat sessions exist
- **WHEN** the user opens Chat History on the Dashboard and selects a session
- **THEN** the session's transcript is displayed alongside the interactive composer
- **AND** sending a message drives the agent on that session and streams progress live

#### Scenario: Deleting a chat from Chat History
- **WHEN** the user clicks Delete on a session in Chat History
- **THEN** the session is ended and removed from both the session list and persistent storage

### Requirement: Dashboard organizes Settings by category starting with Provider

The Dashboard web page SHALL include a **Settings** section (`#/settings` redirecting to `#/settings/provider`, and `#/settings/:category`) organized into a category list and an active category panel. Initially, the Settings categories list SHALL contain one category: **Provider**, which exposes model selection and OpenAI-compatible API connection management (add, test, edit, remove).

#### Scenario: Opening Settings shows the Provider category
- **WHEN** the user navigates to Settings on the Dashboard
- **THEN** the Settings category sidebar lists **Provider** as the active category
- **AND** the content pane displays Model selection, configured Connections, and the Add a connection form

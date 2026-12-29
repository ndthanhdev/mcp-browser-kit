# agent-session-persistence Specification

## Purpose

Defines durable persistence of browser-agent sessions, model messages, and replayable progress histories across extension background restarts.

## ADDED Requirements

### Requirement: Agent sessions persist across background restarts

`BrowserAgentUseCase` SHALL accept an optional `AgentSessionStoreOutputPort`. When bound, creating, updating, messaging, completing, aborting, or failing a session SHALL persist its `AgentSession`, `ModelMessage[]` transcript, and durable `AgentProgressEvent[]` history, and ending a session SHALL delete it from the store. On first access after startup, `BrowserAgentUseCase` SHALL hydrate all persisted sessions from the store.

#### Scenario: Session survives a fresh BrowserAgentUseCase instance
- **GIVEN** a session was created and received user and assistant messages with a bound `AgentSessionStoreOutputPort`
- **WHEN** a new `BrowserAgentUseCase` instance is created against the same store
- **THEN** `listSessions`, `getSession`, and `getHistory` return the previously saved session and its durable transcript

#### Scenario: Ending a session deletes it from persistence
- **WHEN** `endSession(sessionId)` is called
- **THEN** the session is removed from both memory and the bound `AgentSessionStoreOutputPort`

### Requirement: Interrupted running sessions recover to idle on hydration

When hydrating persisted sessions, any session whose stored status is `"running"` SHALL be normalized to `"idle"` and persisted so the user can inspect or continue the conversation after a background worker restart.

#### Scenario: Worker terminates mid-turn
- **GIVEN** a persisted session has `status: "running"`
- **WHEN** `BrowserAgentUseCase` hydrates from the store
- **THEN** the hydrated session has `status: "idle"`

### Requirement: Untitled sessions auto-title from the first user message

When `sendMessage` is called on a session that has no `title`, `BrowserAgentUseCase` SHALL set `session.title` from the normalized first user message (collapsing whitespace and truncating to at most 60 characters).

#### Scenario: First user message sets the session title
- **GIVEN** a session created without an explicit `title`
- **WHEN** `sendMessage` is called with `"  Compare   laptop prices on Example Shop  "`
- **THEN** the session's `title` becomes `"Compare laptop prices on Example Shop"`

### Requirement: Extension persists sessions in IndexedDB

The WXT extension background SHALL bind `DrivenAgentSessionStore` (backed by IndexedDB database `mbk-agent-history`, object store `sessions`, keyed by `session.sessionId`) to `AgentSessionStoreOutputPort`.

#### Scenario: IndexedDB round-trip
- **WHEN** `DrivenAgentSessionStore.save` stores a `PersistedAgentSession`
- **THEN** `loadAll` returns that entry and `delete(sessionId)` removes it

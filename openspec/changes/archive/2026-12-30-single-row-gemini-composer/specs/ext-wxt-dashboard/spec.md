# Spec Delta

## MODIFIED Requirements

### Requirement: Chat composer uses a pill input with embedded action button

The shared chat `Composer` SHALL render a generous single-row rounded pill container (`minHeight: 64px`, `32px` radius) with a borderless multiline text input and embedded `40px` circular Send button (replaced by Stop while running) vertically centered on one row, growing vertically only when multiline text is entered.

#### Scenario: Sending or stopping a turn from the pill composer
- **GIVEN** a chat thread is open in the Dashboard or sidepanel
- **WHEN** the user types a message inside the pill input
- **THEN** the embedded circular Send button becomes enabled and submits on click or Enter
- **AND** while the agent turn is running, an embedded circular Stop button replaces Send

### Requirement: Empty threads vertically center the composer in Gemini style

When a chat thread in the Dashboard or sidepanel has no messages, the chat pane SHALL vertically center the greeting prompt and the single-row Gemini-style pill `Composer`. Switching between an empty thread and an active transcript SHALL keep the `Composer` mounted and smoothly animate its vertical position using the theme's standard motion timing.

#### Scenario: Empty thread centers the composer vertically
- **GIVEN** the user opens a blank new chat or an existing thread with no messages in the Dashboard or sidepanel
- **WHEN** the chat pane renders
- **THEN** the prompt heading and single-row pill `Composer` are centered vertically within the chat pane instead of pinned to the bottom edge

#### Scenario: Sending a message transitions to transcript with bottom-pinned composer
- **GIVEN** an empty thread with the vertically centered composer
- **WHEN** the user sends a message and transcript items appear
- **THEN** the same mounted single-row pill `Composer` smoothly glides from center height to the bottom of the chat pane while the scrollable transcript occupies the main area above it

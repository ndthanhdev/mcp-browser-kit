# Spec Delta

## MODIFIED Requirements

### Requirement: Chat composer uses a pill input with embedded action button

The shared chat `Composer` SHALL render a spacious rounded pill container (`minHeight` at least `60px` in active chats and taller in its expanded empty-thread state) containing a borderless multiline text input alongside an embedded `40px` circular Send button (replaced by a circular Stop button while a turn is running).

#### Scenario: Sending or stopping a turn from the pill composer
- **GIVEN** a chat thread is open in the Dashboard or sidepanel
- **WHEN** the user types a message inside the pill input
- **THEN** the embedded circular Send button becomes enabled and submits on click or Enter
- **AND** while the agent turn is running, an embedded circular Stop button replaces Send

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

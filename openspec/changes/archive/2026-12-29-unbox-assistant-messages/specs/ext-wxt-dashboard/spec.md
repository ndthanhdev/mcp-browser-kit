# Spec Delta: ext-wxt-dashboard

## ADDED Requirements

### Requirement: Assistant messages render without a bubble container

In chat transcripts across the Dashboard and sidepanel, user messages SHALL render in right-aligned rounded bubbles while assistant (agent) responses SHALL render directly on the background canvas at full column width without a bubble border or background fill.

#### Scenario: User and assistant messages render with distinct styles
- **GIVEN** a chat thread contains both user and assistant messages
- **WHEN** the transcript is rendered
- **THEN** user messages appear inside right-aligned filled bubbles
- **AND** assistant responses render as unboxed markdown prose across the full width of the chat column

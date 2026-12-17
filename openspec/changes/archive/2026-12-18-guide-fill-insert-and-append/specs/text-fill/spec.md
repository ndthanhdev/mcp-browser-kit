# Spec Delta

## ADDED Requirements

### Requirement: Fill tool descriptions say when to use each input method

The descriptions of `fillTextToElement` and `fillTextToCoordinates`, and of their `method` parameter, SHALL say when to choose each input method, not only what it does: `"keystrokes"` when the page reacts to individual key presses, and `"insert"` when typing would change the text.

#### Scenario: Insert guidance
- **WHEN** an agent lists the MCP tools
- **THEN** the descriptions of both fill tools and of their `method` parameter say to use `"insert"` when typing would change the text
- **AND** the fill tool descriptions name editors that auto-indent lines or auto-close brackets and quotes as examples

#### Scenario: Keystrokes guidance is kept
- **WHEN** an agent lists the MCP tools
- **THEN** the descriptions of both fill tools say to use `"keystrokes"` when the page reacts to individual key presses, such as autocomplete and character counters

### Requirement: Fill tool descriptions say to append instead of resending

The descriptions of both fill tools and of their `append` parameter SHALL tell agents to add text to a field that already has content by sending only the new text with `append: true`, instead of resending the field's whole content. They SHALL still tell agents to continue a partial fill with `append: true`.

#### Scenario: Adding to existing content
- **WHEN** an agent lists the MCP tools
- **THEN** the descriptions of both fill tools start by saying the tool replaces a field's text or adds to it with `append: true`
- **AND** the descriptions of both fill tools and of their `append` parameter say to send only the new text with `append: true` when adding to existing content

#### Scenario: Continuing a partial fill
- **WHEN** an agent lists the MCP tools
- **THEN** the descriptions of both fill tools say that when a result has `partial`, the agent calls again with `append: true` and the remaining text, which starts with `partial.next`

#### Scenario: Rich-text editors in the server instructions
- **WHEN** an MCP client reads the server instructions
- **THEN** the guidance for rich-text editors says `fillTextToElement` replaces the editor's content, or adds to it with `append: true`

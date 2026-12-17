# text-fill Specification

## Purpose

Defines how the fill tools (`fillTextToElement` and `fillTextToCoordinates`) write text into page fields, including the input method an agent can choose, appending, and how long values are handled across calls.

## Requirements

### Requirement: Fill tools accept an input method

`fillTextToElement` and `fillTextToCoordinates` SHALL accept an optional `method` parameter with the values `"auto"`, `"keystrokes"` or `"insert"`. When `method` is omitted, the tools SHALL behave as `"auto"`. Any other value SHALL be rejected by input validation before anything is written to the page.

#### Scenario: Omitted method defaults to auto
- **WHEN** an agent calls `fillTextToElement` without `method`
- **THEN** the fill behaves exactly as if `method` were `"auto"`

#### Scenario: Invalid method is rejected
- **WHEN** an agent calls `fillTextToCoordinates` with `method: "slow"`
- **THEN** the call fails input validation
- **AND** the target field's content is unchanged

### Requirement: Keystrokes method types every character

With `method: "keystrokes"`, a text-like `<input>` or a `<textarea>` SHALL be filled one character at a time, dispatching keyboard events and an `input` event for every character, followed by a `change` event at the end.

#### Scenario: Key handlers see every character
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with `"hello"` and `method: "keystrokes"`
- **THEN** the listener receives one `keydown` event for each of the 5 characters
- **AND** the textarea's value is `"hello"`

#### Scenario: Every character is followed by a pause
- **GIVEN** a `<textarea>` with a `keydown` listener recording timestamps
- **WHEN** an agent fills it with a 20-character value and `method: "keystrokes"`
- **THEN** consecutive `keydown` events are at least 30 ms apart

### Requirement: Keystrokes write at most 100 characters per call

When a call sends keystrokes (`method: "keystrokes"`, or `"auto"` falling back to keystrokes), it SHALL type at most 100 characters of the value, pausing 30–100 ms after each. If the value is longer, it SHALL type the first 100 characters and return `ok: true` with progress for the rest. Characters are counted as Unicode code points.

#### Scenario: Value longer than 100 characters
- **GIVEN** an empty `<textarea>`
- **WHEN** an agent fills it with a 1,000-character value and `method: "keystrokes"`
- **THEN** the call returns `ok: true` with progress `typed: 100`, `total: 1000`
- **AND** the textarea's value equals the first 100 characters of the value

#### Scenario: Value of exactly 100 characters
- **WHEN** an agent fills a `<textarea>` with a 100-character value and `method: "keystrokes"`
- **THEN** the call returns `ok: true` without progress
- **AND** the textarea's value equals the whole value

#### Scenario: Field is not modified after the call returns
- **WHEN** a fill with `method: "keystrokes"` returns
- **THEN** the field's value does not change afterwards without further tool calls

### Requirement: Keystrokes stop at a safety limit and report progress

Keystrokes SHALL stop once a time budget shorter than the tab-call timeout runs out, for example on a page that handles each key slowly. The call SHALL then return `ok: true` with progress for the characters typed so far. If no character could be typed, the call SHALL fail. Text left by a stopped or rejected attempt SHALL NOT be reported as more than what was actually typed.

#### Scenario: Slow page
- **GIVEN** a field that accepts only typed characters and takes 150 ms to handle each key
- **WHEN** an agent fills it with a 100-character value and `method: "keystrokes"`
- **THEN** the call returns `ok: true` within the tab-call timeout, with progress `typed` below 100 and `total: 100`
- **AND** the field's value equals the first `typed` characters of the value
- **AND** the field's value does not change after the call returns

### Requirement: Fill results report progress

When a fill writes only part of the value, its result SHALL include `partial` with `typed` (characters written), `total` (characters in the value) and `next` (up to the first 20 characters not yet written), and its text summary SHALL tell the agent to send the rest with `append: true`. A fill that writes the whole value SHALL NOT include `partial`.

#### Scenario: Partial result
- **WHEN** a keystrokes fill of 250 characters types the first 100
- **THEN** the result includes `partial` with `typed: 100`, `total: 250` and `next` equal to characters 101–120 of the value
- **AND** the text summary says to call again with `append: true` and the remaining 150 characters

### Requirement: Insert method writes the value in one step

With `method: "insert"`, a text-like `<input>` or a `<textarea>` SHALL receive the whole value in a single insertion that fires `input` events frameworks observe (for example React's `onChange`), without per-character keyboard events. The insert method SHALL NOT fall back to keystrokes.

#### Scenario: Inserting long text
- **GIVEN** a React-controlled `<textarea>`
- **WHEN** an agent fills it with a 10,000-character value and `method: "insert"`
- **THEN** the call returns `ok: true`
- **AND** the textarea's value and the React component state both equal the 10,000-character value

#### Scenario: No per-character key events
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with `"hello"` and `method: "insert"`
- **THEN** the listener does not receive one `keydown` per character

#### Scenario: Typing-only field rejects the insert method
- **GIVEN** a field that accepts only typed characters
- **WHEN** an agent fills it with `method: "insert"`
- **THEN** the call returns `ok: false`
- **AND** the field's content is unchanged

### Requirement: Auto method chooses by value length

With `method: "auto"`, values of 100 characters or fewer SHALL be typed as with `"keystrokes"`. Longer values SHALL first be written in one step as with `"insert"`; if the field rejects that, they SHALL be typed as with `"keystrokes"`, which types the first 100 characters and reports progress.

#### Scenario: Short value is typed
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with a 50-character value and no `method` parameter
- **THEN** the listener receives one `keydown` event per character

#### Scenario: Long value is inserted in one step
- **GIVEN** a `<textarea>`
- **WHEN** an agent fills it with a 1,000-character value and no `method` parameter
- **THEN** the call returns `ok: true` without per-character keystrokes
- **AND** the textarea's value equals the 1,000-character value

#### Scenario: Typing-only field falls back to keystrokes
- **GIVEN** a field that accepts only typed characters
- **WHEN** an agent fills it with a 1,000-character value and no `method` parameter
- **THEN** the call returns `ok: true` with progress `typed: 100`, `total: 1000`
- **AND** the field's value equals the first 100 characters of the value

### Requirement: Input method applies only to text inputs and textareas

The input method SHALL affect only text-like `<input>` elements and `<textarea>` elements. Rich-text editors (`contenteditable`) and value-type inputs (date, time, datetime-local, month, week, color, range) SHALL be filled the same way regardless of `method`.

#### Scenario: Rich-text editor ignores the method
- **GIVEN** a contenteditable rich-text editor
- **WHEN** an agent fills it with `method: "keystrokes"`
- **THEN** the editor is filled exactly as with `method: "insert"`

#### Scenario: Date input ignores the method
- **GIVEN** an `<input type="date">`
- **WHEN** an agent fills it with `"2026-12-15"` and `method: "keystrokes"`
- **THEN** the input's value is `"2026-12-15"`, set in one step

### Requirement: Fill tools can append

`fillTextToElement` and `fillTextToCoordinates` SHALL accept an optional boolean `append`. When `append` is true, the text SHALL be added after the field's current content instead of replacing it, in text-like `<input>` elements, `<textarea>` elements and rich-text editors. When `append` is omitted or false, the content SHALL be replaced as before.

#### Scenario: Append to a textarea
- **GIVEN** a `<textarea>` containing `"Hello "`
- **WHEN** an agent fills it with `"world"` and `append: true`
- **THEN** the textarea's value is `"Hello world"`

#### Scenario: Long text across several calls
- **GIVEN** an empty `<textarea>` with a `keydown` listener
- **WHEN** an agent types a 250-character value with `method: "keystrokes"` in three calls of 100, 100 and 50 characters, the last two with `append: true`
- **THEN** every call returns `ok: true` without progress
- **AND** the textarea's value equals the 250-character value
- **AND** the listener received 250 `keydown` events

#### Scenario: Append to a rich-text editor
- **GIVEN** a contenteditable rich-text editor containing the paragraph `"First line"`
- **WHEN** an agent fills it with `"\nSecond line"` and `append: true`
- **THEN** the editor contains the paragraphs `"First line"` and `"Second line"`

### Requirement: Append is rejected on value-type inputs

`append: true` SHALL be rejected on value-type inputs (date, time, datetime-local, month, week, color, range) before anything is written, with a reason saying append is not supported for that input type.

#### Scenario: Append to a date input
- **GIVEN** an `<input type="date">` with value `"2026-12-15"`
- **WHEN** an agent fills it with `"2026-12-16"` and `append: true`
- **THEN** the call returns `ok: false` with a reason that append is not supported for `input[type=date]`
- **AND** the input's value is still `"2026-12-15"`

### Requirement: Fill tools stay compatible across server and extension versions

Adding `method` and `append` SHALL NOT break a server and extension of different minor versions. An extension that does not know `method` SHALL keep its previous behavior, and a server that does not send it SHALL get `"auto"` behavior from a newer extension. An append request to an extension that does not support append SHALL fail without changing the field, with a reason telling the user to update the extension.

#### Scenario: Older server with newer extension
- **WHEN** a server that does not send `method` asks a newer extension to fill a field
- **THEN** the extension fills it using `"auto"` behavior

#### Scenario: Newer server with older extension
- **WHEN** a newer server sends `method` to an extension that does not support it
- **THEN** the extension ignores the parameter and fills the field as before

#### Scenario: Append with an older extension
- **WHEN** an agent calls a fill tool with `append: true` on a browser whose extension does not support append
- **THEN** the call returns `ok: false` with a reason telling the user to update the browser extension
- **AND** the field's content is unchanged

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

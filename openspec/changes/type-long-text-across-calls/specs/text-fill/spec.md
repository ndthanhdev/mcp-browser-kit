# Spec Delta

## ADDED Requirements

### Requirement: Human typing writes at most 100 characters per call

When a call types (`typing: "human"`, or `"auto"` falling back to typing), it SHALL type at most 100 characters of the value, pausing 30–100 ms after each. If the value is longer, it SHALL type the first 100 characters and return `ok: true` with progress for the rest. Characters are counted as Unicode code points.

#### Scenario: Value longer than 100 characters
- **GIVEN** an empty `<textarea>`
- **WHEN** an agent fills it with a 1,000-character value and `typing: "human"`
- **THEN** the call returns `ok: true` with progress `typed: 100`, `total: 1000`
- **AND** the textarea's value equals the first 100 characters of the value

#### Scenario: Value of exactly 100 characters
- **WHEN** an agent fills a `<textarea>` with a 100-character value and `typing: "human"`
- **THEN** the call returns `ok: true` without progress
- **AND** the textarea's value equals the whole value

#### Scenario: Field is not modified after the call returns
- **WHEN** a fill with `typing: "human"` returns
- **THEN** the field's value does not change afterwards without further tool calls

### Requirement: Typing stops at a safety limit and reports progress

Typing SHALL stop once a time budget shorter than the tab-call timeout runs out, for example on a page that handles each key slowly. The call SHALL then return `ok: true` with progress for the characters typed so far. If no character could be typed, the call SHALL fail. Text left by a stopped or rejected attempt SHALL NOT be reported as more than what was actually typed.

#### Scenario: Slow page
- **GIVEN** a field that accepts only typed characters and takes 150 ms to handle each key
- **WHEN** an agent fills it with a 100-character value and `typing: "human"`
- **THEN** the call returns `ok: true` within the tab-call timeout, with progress `typed` below 100 and `total: 100`
- **AND** the field's value equals the first `typed` characters of the value
- **AND** the field's value does not change after the call returns

### Requirement: Fill results report progress

When a fill writes only part of the value, its result SHALL include `partial` with `typed` (characters written), `total` (characters in the value) and `next` (up to the first 20 characters not yet written), and its text summary SHALL tell the agent to send the rest with `append: true`. A fill that writes the whole value SHALL NOT include `partial`.

#### Scenario: Partial result
- **WHEN** a human-mode fill of 250 characters types the first 100
- **THEN** the result includes `partial` with `typed: 100`, `total: 250` and `next` equal to characters 101–120 of the value
- **AND** the text summary says to call again with `append: true` and the remaining 150 characters

### Requirement: Fill tools can append

`fillTextToElement` and `fillTextToCoordinates` SHALL accept an optional boolean `append`. When `append` is true, the text SHALL be added after the field's current content instead of replacing it, in text-like `<input>` elements, `<textarea>` elements and rich-text editors. When `append` is omitted or false, the content SHALL be replaced as before.

#### Scenario: Append to a textarea
- **GIVEN** a `<textarea>` containing `"Hello "`
- **WHEN** an agent fills it with `"world"` and `append: true`
- **THEN** the textarea's value is `"Hello world"`

#### Scenario: Long text across several calls
- **GIVEN** an empty `<textarea>` with a `keydown` listener
- **WHEN** an agent types a 250-character value with `typing: "human"` in three calls of 100, 100 and 50 characters, the last two with `append: true`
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

## MODIFIED Requirements

### Requirement: Human typing mode types every character

With `typing: "human"`, a text-like `<input>` or a `<textarea>` SHALL be filled one character at a time, dispatching keyboard events and an `input` event for every character, followed by a `change` event at the end.

#### Scenario: Key handlers see every character
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with `"hello"` and `typing: "human"`
- **THEN** the listener receives one `keydown` event for each of the 5 characters
- **AND** the textarea's value is `"hello"`

#### Scenario: Every character is followed by a pause
- **GIVEN** a `<textarea>` with a `keydown` listener recording timestamps
- **WHEN** an agent fills it with a 20-character value and `typing: "human"`
- **THEN** consecutive `keydown` events are at least 30 ms apart

### Requirement: Auto typing mode chooses by value length

With `typing: "auto"`, values of 100 characters or fewer SHALL be typed as in `"human"` mode. Longer values SHALL first be inserted in one step as in `"fast"` mode; if the field rejects the insert, they SHALL be typed as in `"human"` mode, which types the first 100 characters and reports progress.

#### Scenario: Short value is typed
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with a 50-character value and no `typing` parameter
- **THEN** the listener receives one `keydown` event per character

#### Scenario: Long value is inserted in one step
- **GIVEN** a `<textarea>`
- **WHEN** an agent fills it with a 1,000-character value and no `typing` parameter
- **THEN** the call returns `ok: true` without per-character typing
- **AND** the textarea's value equals the 1,000-character value

#### Scenario: Typing-only field falls back to typing
- **GIVEN** a field that accepts only typed characters
- **WHEN** an agent fills it with a 1,000-character value and no `typing` parameter
- **THEN** the call returns `ok: true` with progress `typed: 100`, `total: 1000`
- **AND** the field's value equals the first 100 characters of the value

### Requirement: Fill tools stay compatible across server and extension versions

Adding the typing mode and `append` SHALL NOT break a server and extension of different minor versions. An extension that does not know `typing` SHALL keep its previous behavior, and a server that does not send it SHALL get `"auto"` behavior from a newer extension. An append request to an extension that does not support append SHALL fail without changing the field, with a reason telling the user to update the extension.

#### Scenario: Older server with newer extension
- **WHEN** a server that does not send `typing` asks a newer extension to fill a field
- **THEN** the extension fills it using `"auto"` behavior

#### Scenario: Newer server with older extension
- **WHEN** a newer server sends `typing` to an extension that does not support it
- **THEN** the extension ignores the parameter and fills the field as before

#### Scenario: Append with an older extension
- **WHEN** an agent calls a fill tool with `append: true` on a browser whose extension does not support append
- **THEN** the call returns `ok: false` with a reason telling the user to update the browser extension
- **AND** the field's content is unchanged

## REMOVED Requirements

### Requirement: Human typing paces itself to fit a time budget

**Reason**: Typing in bursts made long text fit one call but no longer typed at a human pace. Each call now types at most 100 characters, one character and one pause at a time.

**Migration**: Send long text for typing-sensitive fields in pieces of up to 100 characters, continuing with `append: true`. A call given more text types the first 100 characters and reports progress.

### Requirement: Typing that cannot finish fails clearly

**Reason**: A typing attempt that runs out of time now reports how far it got with `ok: true` and `partial`, the same way as the 100-character limit, so agents handle one kind of partial result.

**Migration**: When a fill result includes `partial`, send the remaining text with `append: true`.

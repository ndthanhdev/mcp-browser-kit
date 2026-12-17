# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Human typing mode types every character`
- TO: `### Requirement: Keystrokes method types every character`

## REMOVED Requirements

### Requirement: Human typing paces itself to fit a time budget

**Reason**: Typing in bursts made long text fit one call but no longer typed at a human pace. Each call now sends at most 100 keystrokes, one character and one pause at a time.

**Migration**: Send long text for keystroke-sensitive fields in pieces of up to 100 characters, continuing with `append: true`. A call given more text types the first 100 characters and reports progress.

### Requirement: Typing that cannot finish fails clearly

**Reason**: A keystroke attempt that runs out of time now reports how far it got with `ok: true` and `partial`, the same way as the 100-character limit, so agents handle one kind of partial result.

**Migration**: When a fill result includes `partial`, send the remaining text with `append: true`.

### Requirement: Fill tools accept a typing mode

**Reason**: Renamed together with the `typing` parameter, which becomes `method` with the values `"auto"`, `"keystrokes"` and `"insert"`. Replaced by "Fill tools accept an input method".

**Migration**: Pass `method` instead of `typing`: `"keystrokes"` for `"human"`, `"insert"` for `"fast"`; `"auto"` is unchanged.

### Requirement: Fast typing mode inserts the value in one step

**Reason**: Renamed together with the `typing` parameter, which becomes `method` with the values `"auto"`, `"keystrokes"` and `"insert"`. Replaced by "Insert method writes the value in one step".

**Migration**: Pass `method` instead of `typing`: `"keystrokes"` for `"human"`, `"insert"` for `"fast"`; `"auto"` is unchanged.

### Requirement: Auto typing mode chooses by value length

**Reason**: Renamed together with the `typing` parameter, which becomes `method` with the values `"auto"`, `"keystrokes"` and `"insert"`. Replaced by "Auto method chooses by value length".

**Migration**: Pass `method` instead of `typing`: `"keystrokes"` for `"human"`, `"insert"` for `"fast"`; `"auto"` is unchanged.

### Requirement: Typing mode applies only to text inputs and textareas

**Reason**: Renamed together with the `typing` parameter, which becomes `method` with the values `"auto"`, `"keystrokes"` and `"insert"`. Replaced by "Input method applies only to text inputs and textareas".

**Migration**: Pass `method` instead of `typing`: `"keystrokes"` for `"human"`, `"insert"` for `"fast"`; `"auto"` is unchanged.

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Fill tools accept an input method

`fillTextToElement` and `fillTextToCoordinates` SHALL accept an optional `method` parameter with the values `"auto"`, `"keystrokes"` or `"insert"`. When `method` is omitted, the tools SHALL behave as `"auto"`. Any other value SHALL be rejected by input validation before anything is written to the page.

#### Scenario: Omitted method defaults to auto
- **WHEN** an agent calls `fillTextToElement` without `method`
- **THEN** the fill behaves exactly as if `method` were `"auto"`

#### Scenario: Invalid method is rejected
- **WHEN** an agent calls `fillTextToCoordinates` with `method: "slow"`
- **THEN** the call fails input validation
- **AND** the target field's content is unchanged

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

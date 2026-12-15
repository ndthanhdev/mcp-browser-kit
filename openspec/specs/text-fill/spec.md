# text-fill Specification

## Purpose

Defines how the fill tools (`fillTextToElement` and `fillTextToCoordinates`) write text into page fields, including the typing mode an agent can choose and how long values are handled so they complete within the tool call.

## Requirements

### Requirement: Fill tools accept a typing mode

`fillTextToElement` and `fillTextToCoordinates` SHALL accept an optional `typing` parameter with the values `"auto"`, `"human"` or `"fast"`. When `typing` is omitted, the tools SHALL behave as `"auto"`. Any other value SHALL be rejected by input validation before anything is written to the page.

#### Scenario: Omitted typing mode defaults to auto
- **WHEN** an agent calls `fillTextToElement` without `typing`
- **THEN** the fill behaves exactly as if `typing` were `"auto"`

#### Scenario: Invalid typing mode is rejected
- **WHEN** an agent calls `fillTextToCoordinates` with `typing: "slow"`
- **THEN** the call fails input validation
- **AND** the target field's content is unchanged

### Requirement: Human typing mode types every character

With `typing: "human"`, a text-like `<input>` or a `<textarea>` SHALL be filled one character at a time, dispatching keyboard events and an `input` event for every character, followed by a `change` event at the end.

#### Scenario: Key handlers see every character
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with `"hello"` and `typing: "human"`
- **THEN** the listener receives one `keydown` event for each of the 5 characters
- **AND** the textarea's value is `"hello"`

### Requirement: Human typing paces itself to fit a time budget

Human typing SHALL finish within a time budget shorter than the tab-call timeout. Short values SHALL pause after every character; longer values SHALL be typed in bursts with pauses only between bursts, sized so the whole value fits the budget. Every character SHALL still get its own keyboard and `input` events.

#### Scenario: Long text in human mode is typed in full
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with a 2,000-character value and `typing: "human"`
- **THEN** the call returns `ok: true` within the tab-call timeout
- **AND** the textarea's value equals the 2,000-character value
- **AND** the listener received 2,000 `keydown` events

#### Scenario: Field is not modified after the call returns
- **WHEN** a fill with `typing: "human"` returns
- **THEN** the field's value does not change afterwards without further tool calls

### Requirement: Typing that cannot finish fails clearly

If typing cannot finish within the budget, for example because the page handles each key slowly, typing SHALL stop. Partial text left by a stopped or rejected attempt SHALL NOT count as a successful fill. When no attempt succeeds, the failure reason SHALL state how many characters were typed out of the total.

#### Scenario: Slow typing-only field
- **GIVEN** a field that accepts only typed characters and takes 10 ms to handle each key
- **WHEN** an agent fills it with a 2,000-character value and `typing: "human"`
- **THEN** the call returns `ok: false` within the tab-call timeout
- **AND** the reason states how many of the 2,000 characters were typed
- **AND** the field's value does not change after the call returns

### Requirement: Fast typing mode inserts the value in one step

With `typing: "fast"`, a text-like `<input>` or a `<textarea>` SHALL receive the whole value in a single insertion that fires `input` events frameworks observe (for example React's `onChange`), without per-character keyboard events. Fast mode SHALL NOT fall back to typing.

#### Scenario: Fast fill of long text
- **GIVEN** a React-controlled `<textarea>`
- **WHEN** an agent fills it with a 10,000-character value and `typing: "fast"`
- **THEN** the call returns `ok: true`
- **AND** the textarea's value and the React component state both equal the 10,000-character value

#### Scenario: No per-character key events
- **GIVEN** a `<textarea>` with a `keydown` listener
- **WHEN** an agent fills it with `"hello"` and `typing: "fast"`
- **THEN** the listener does not receive one `keydown` per character

#### Scenario: Typing-only field rejects fast mode
- **GIVEN** a field that accepts only typed characters
- **WHEN** an agent fills it with `typing: "fast"`
- **THEN** the call returns `ok: false`
- **AND** the field's content is unchanged

### Requirement: Auto typing mode chooses by value length

With `typing: "auto"`, values of 200 characters or fewer SHALL be typed as in `"human"` mode. Longer values SHALL first be inserted in one step as in `"fast"` mode; if the field rejects the insert, they SHALL be typed as in `"human"` mode.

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
- **THEN** the call returns `ok: true`
- **AND** the field's value equals the 1,000-character value

### Requirement: Typing mode applies only to text inputs and textareas

The typing mode SHALL affect only text-like `<input>` elements and `<textarea>` elements. Rich-text editors (`contenteditable`) and value-type inputs (date, time, datetime-local, month, week, color, range) SHALL be filled the same way regardless of `typing`.

#### Scenario: Rich-text editor ignores typing mode
- **GIVEN** a contenteditable rich-text editor
- **WHEN** an agent fills it with `typing: "human"`
- **THEN** the editor is filled exactly as with `typing: "fast"`

#### Scenario: Date input ignores typing mode
- **GIVEN** an `<input type="date">`
- **WHEN** an agent fills it with `"2026-12-15"` and `typing: "human"`
- **THEN** the input's value is `"2026-12-15"`, set in one step

### Requirement: Fill tools stay compatible across server and extension versions

Adding the typing mode SHALL NOT break a server and extension of different minor versions. An extension that does not know the parameter SHALL keep its previous behavior, and a server that does not send it SHALL get `"auto"` behavior from a newer extension.

#### Scenario: Older server with newer extension
- **WHEN** a server that does not send `typing` asks a newer extension to fill a field
- **THEN** the extension fills it using `"auto"` behavior

#### Scenario: Newer server with older extension
- **WHEN** a newer server sends `typing` to an extension that does not support it
- **THEN** the extension ignores the parameter and fills the field as before

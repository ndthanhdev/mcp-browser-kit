# Design

## Context

See proposal.md (Why). Current state:

- Agents see fill guidance in three places: the tool descriptions built from `FILL_METHOD` and `FILL_APPEND` in `packages/core-server/src/core/mcp-descriptions.ts`, the `method` and `append` input schema descriptions in `packages/server-driving-mcp-server/src/utils/tool-schemas.ts`, and the server instructions' "Complex inputs" list.
- `packages/driven-prompt-provider/src/content/mcp-server.ts` holds a copy of the descriptions and server instructions. The MCP prompt evals send that copy's instructions as the system prompt, and take tool descriptions and schemas from the built server. The two copies must match.
- One run of the MCP suite against `bifrost/small` passed 28 of 30. The failures were the two new cases this change targets: appending (the model resent the draft) and `insert` (the model left `method` out).

## Goals / Non-Goals

**Goals:**
- Each fill option that needs judgment comes with a criterion an agent can match against the task: what about the page or the request calls for it.
- Guidance for one option doesn't pull agents into misusing another: `insert` doesn't steal keystroke-sensitive fields, and `append` doesn't leak into replacing.
- Prompt evals grade what ends up in the field, so any correct sequence of calls passes.

**Non-Goals:**
- Changing fill behavior, parameters or results.
- The in-extension browser agent's fill tools, which don't expose `method` or `append`.
- Restructuring or shortening the rest of the descriptions.

## Decisions

### 1. Say when, next to what

Each option keeps its current "what it does" sentence and gains a "use it when" clause in the same sentence, matching how `"keystrokes"` is already written:

- `"insert"`: `…writes the value in one step and never sends keystrokes: use it when typing would change the text, e.g. code editors that auto-indent lines or auto-close brackets and quotes.`
- `append`: after the sentence on what it does, `To add to a field that already has text, send only the new text with append: true; do not resend the whole content.` The `partial` sentence follows unchanged.

The `insert` examples are editors that rewrite typed characters. Autocomplete stays only under `"keystrokes"`, since a suggestion picker needs key presses to open.

Alternatives: a separate "Choosing a method" paragraph (agents read the method list in order, so the criterion belongs next to the option); a general "prefer insert" rule (wrong for autocomplete, mentions and counters, which the keystrokes case checks).

### 2. Lead lines name both actions

`Replace the text of …` becomes `Replace the text of …, or add to it with append: true.` for both fill tools. The server instructions' rich-text line becomes `fillTextToElement replaces their whole content, or adds to it with append: true (line breaks become paragraphs)`.

Rationale: the lead line is what agents use to pick a tool. Naming only replacing suggests resending is the only way to add.

### 3. Schema descriptions mirror the guidance in short form

Some clients show only the input schema next to each argument.

- `method`: append `; use "insert" when typing would change the text (auto-indenting or bracket-closing editors)` to the current text.
- `append`: `Add the text after the field's current content instead of replacing it: send only the new text when adding to existing content, or the rest of a partial fill.`

### 4. Both description copies change together

Edit both files in the same task and check them with `diff` on the extracted strings, as earlier fill changes did. Sharing one module is out of scope: the copies live in different layers (core-server and the prompt provider) for existing reasons.

### 5. Evals grade the field's content

Already in the working tree, in `apps/prompt-evals`:

- `FakeMcpBrowser` applies the extension's rules to `fillTextToElement`: `auto` types up to 100 characters and inserts longer text; fields marked typing-only reject inserts, so `auto` falls back to typing and `insert` fails with the extension's reason; a call types at most 100 characters and returns the server's "Typed N of M characters…" text; `append` adds to the current content. It records each field's final content and how many characters were typed or inserted, and reading tools return the updated value.
- An `issue` fixture on a new issue-tracker tab (`1860`) has a title, a typing-only description, a stack trace editor, a comment draft and two buttons.
- A `fieldValue` assertion checks a field's final content (exact or regex), and optionally that every character was typed or inserted.
- Five cases in `mcp/tests/interaction.yaml`: replace, append, long text across calls, keystrokes and insert.

Rationale: models reach correct results by different call sequences, for example splitting text up front or reacting to `partial`. Grading the outcome accepts all of them and still fails on lost text, duplicated text or the wrong input method. The append case also checks that the first fill used `append: true`, because retyping gives the right text but isn't the behavior being taught.

### 6. Measure on a pinned model, before and after, with repeats

A single run is noisy, and `bifrost/small` is a gateway alias whose backend changes between runs. A first attempt on the alias went from 12/15 before to 8/15 after, with `insert` swinging 0/1 → 3/3 → 0/3, so it couldn't separate the wording from the backend.

Measure on one pinned model id instead: `Magnitude/hf:AtomicChat/DeepSeek-V4.1-Flash-1214-Uncensored-GSQ-RCO-GGUF/Q2_K-Fast/DeepSeek-V4.1-Flash-1214-GSQ-RCO-Q2_K-Fast-00001-of-00007.gguf`, the backend `bifrost/small` resolved to during that attempt. Set it through `PROMPT_EVALS_LLM_MODEL` for these runs only.

- **Before:** temporarily restore the three description files to `HEAD` (`git stash push` on just those paths), rebuild the server, and run the five fill cases with `--repeat 5`.
- **After:** restore the edits, rebuild, and run the same command.
- Then run both full suites once with the `.env` model, as CI would.

Accept when the five cases pass more often after than before on the pinned model, the append and insert cases don't get worse, and both full suites stay at or above CI's 90% threshold.

### 7. The long-text case gets a larger step budget

The suite stops each test after 6 model steps. The long-text case needs at least 4 (three fills and a reply), so one detour, such as a reread or a rejected `insert`, fails it on the step limit instead of on the behavior it checks. Real MCP clients allow many more steps.

The MCP provider reads an optional `maxSteps` test var that overrides its configured `maxSteps`, and the long-text case sets it to 10. The 4-read limit still applies, so a run that wanders through reads still fails.

## Risks / Trade-offs

- [Agents start using `insert` on keystroke-sensitive fields] → The keystrokes case fails if any character is inserted; the insert examples name only editors that rewrite typed text.
- [Agents start appending when asked to replace] → The replace case checks the exact final value, so a leftover prefix fails.
- [Longer descriptions cost tokens on every tool list] → About 60 words across the strings; no other text changes.
- [Results reflect one model] → The repeats run on one pinned model so before and after are comparable; the full suites then run on the `.env` model, as CI would.

## Migration Plan

Description and eval changes only, released with the next server build. Rollback is a revert.

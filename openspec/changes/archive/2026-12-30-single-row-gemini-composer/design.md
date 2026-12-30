# Design

## Context

`Composer` currently switches between `minHeight: 60` (active) and `minHeight: 112` (empty thread via `expanded`). The user wants Gemini's sleek single-row pill look (`~64px` tall, full pill ends) even when centered on an empty thread. See `proposal.md` for motivation.

## Goals / Non-Goals

**Goals:**
- Keep `Composer` a single-row generous pill (`minHeight: 64px`, `borderRadius: "32px"`, `pl: 3`, `pr: 1.5`, `py: 1.5`) with the input and `40px` Send/Stop button vertically centered on one row across both empty and active threads.
- Preserve multiline auto-growth when the user types wrapped text or `Shift+Enter`, keeping the action button anchored at bottom-right.
- Preserve the smooth center-to-bottom `flex-grow` transition in `DashboardChatsScreen` and `ChatThreadScreen`.

**Non-Goals:**
- Adding model selector dropdowns, attachment `+` buttons, or voice/mode toggles inside the composer.

## Decisions

### 1. Replace multi-row `expanded` height with single-row `elevated` pill
- **Choice:** Rename `expanded?: boolean` to `elevated?: boolean` on `ComposerProps`. Keep `minHeight: 64`, `borderRadius: "32px"`, `pl: 3`, `pr: 1.5`, `py: 1.5` (`12 + 40 + 12 = 64px`) constant in both states, and only transition the soft Gemini elevation `box-shadow` when `elevated` toggles.
- **Alignment:** Keep `InputBase` at `fontSize: "1.0625rem"`, `lineHeight: 1.55`, `py: 0.85` (`~40px` single-line height, matching the `40px` circular button) inside a flex row with `alignItems: "flex-end"`. When single-line, both the `40px` input and `40px` button are identically centered inside the `64px` pill (`12px` top + `40px` + `12px` bottom); when the user enters multiple lines, the button naturally stays anchored to the bottom-right.

## Risks / Trade-offs

- **None** — this simplifies `Composer` styling and removes unnecessary vertical height jitter during the center-to-bottom glide.

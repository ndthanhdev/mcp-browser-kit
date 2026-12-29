# Proposal: Unboxed Assistant Messages (Gemini / ChatGPT Style)

## Why

Wrapping assistant responses inside bordered bubbles constrains markdown prose, lists, code blocks, and tables to 85% width and adds unnecessary visual noise compared to modern AI chat interfaces (Gemini, ChatGPT, Claude).

## What Changes

- Update `MessageBubble` (`apps/ext-wxt/components/elements/message-bubble.tsx`) so assistant messages (`fromUser === false`) render directly on the canvas at full column width without a `Paper` bubble, border, or background fill, while user messages (`fromUser === true`) remain in right-aligned rounded bubbles.

## Capabilities

### Modified Capabilities
- `ext-wxt-dashboard`: Specify that user messages render in right-aligned bubbles and assistant responses render directly on the canvas without a bubble container.

## Impact

- `apps/ext-wxt/components/elements/message-bubble.tsx`

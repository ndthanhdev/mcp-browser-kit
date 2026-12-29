# Design: Unboxed Assistant Messages

In `apps/ext-wxt/components/elements/message-bubble.tsx`, return a plain `<Box sx={{ width: "100%", minWidth: 0, py: 0.5, color: "text.primary" }}>` wrapping `<MarkdownContent>` when `!fromUser`, and keep the right-aligned filled `<Paper>` bubble (`borderRadius: 3`) when `fromUser` is true. Because `MessageBubble` is shared by `DashboardChatsScreen` and `ChatThreadScreen`, both Dashboard and sidepanel adopt the cleaner look automatically.

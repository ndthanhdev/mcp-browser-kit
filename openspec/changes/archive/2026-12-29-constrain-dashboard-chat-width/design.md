# Design: Constrain Dashboard Chat View Width

- `MessageList` wraps its `<Stack>` inside a full-width scrollable `<Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>`. When `maxWidth` is provided, the inner `<Stack>` receives `maxWidth` and `mx: "auto"`; when omitted (e.g., sidepanel `ChatThreadScreen`), behavior is unchanged.
- `DashboardChatsScreen` defines `CHAT_CONTENT_MAX_WIDTH = 768` and passes it to `MessageList` and the centered wrappers around the error `Alert` and `Composer`.

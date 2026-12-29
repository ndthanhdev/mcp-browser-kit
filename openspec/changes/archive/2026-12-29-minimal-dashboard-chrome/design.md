# Design: Remove Sidebar/Main Divider & Main Thread Title Bar

- In `DashboardShell`, remove `borderRight: 1` and `borderColor: "divider"` on `<Box component="nav">`, retaining `bgcolor: "background.paper"` beside `bgcolor: "background.default"`.
- In `DashboardChatsScreen`, remove the top header `<Box>` rendering `activeSession.title` so `<MessageList>` starts cleanly at the top of the main pane.

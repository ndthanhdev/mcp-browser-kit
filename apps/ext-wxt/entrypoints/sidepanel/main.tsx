import { MbkThemeProvider } from "@mcp-browser-kit/ui-lib";
import React from "react";
import ReactDom from "react-dom/client";
import { RouterProvider } from "react-router";
import { router } from "@/routes/router";
import { isCloseSidepanelMessage } from "@/utils/sidepanel-visibility";

// Fallback for Chromium < 141 where `chrome.sidePanel.close()` is unavailable:
// allow the background script to close this sidepanel when the active tab in
// its window becomes one of this extension's own pages.
browser.runtime.onMessage.addListener((message) => {
	if (!isCloseSidepanelMessage(message)) {
		return;
	}
	void browser.windows
		.getCurrent()
		.then((win) => {
			if (message.windowId === undefined || win.id === message.windowId) {
				window.close();
			}
		})
		.catch(() => {});
});

const root = document.getElementById("root");
if (!root) {
	throw new Error("Root element not found");
}

ReactDom.createRoot(root).render(
	<React.StrictMode>
		<MbkThemeProvider>
			<RouterProvider router={router} />
		</MbkThemeProvider>
	</React.StrictMode>,
);

import { MbkThemeProvider } from "@mcp-browser-kit/ui-lib";
import React from "react";
import ReactDom from "react-dom/client";
import { RouterProvider } from "react-router";
import { dashboardRouter } from "@/routes/dashboard-router";

const root = document.getElementById("root");
if (!root) {
	throw new Error("Root element not found");
}

ReactDom.createRoot(root).render(
	<React.StrictMode>
		<MbkThemeProvider>
			<RouterProvider router={dashboardRouter} />
		</MbkThemeProvider>
	</React.StrictMode>,
);

import { createHashRouter, Navigate } from "react-router";
import { RouteErrorScreen } from "@/components/screens/route-error-screen";
import { DashboardChatsPage } from "@/pages/dashboard-chats-page";
import { DashboardLogsPage } from "@/pages/dashboard-logs-page";
import { DashboardMorePage } from "@/pages/dashboard-more-page";
import { DashboardSettingsPage } from "@/pages/dashboard-settings-page";
import { DashboardLayout } from "@/routes/dashboard-layout";
import { dashboardRoutePaths } from "@/routes/dashboard-paths";

/**
 * Hash routing for `chrome-extension://<id>/dashboard.html` so every deep link
 * remains directly reloadable without server-side path rewrites.
 */
export const dashboardRouter = createHashRouter([
	{
		element: <DashboardLayout />,
		errorElement: <RouteErrorScreen />,
		children: [
			{
				index: true,
				element: <Navigate to={dashboardRoutePaths.chats} replace />,
			},
			{
				path: dashboardRoutePaths.chats,
				element: <DashboardChatsPage />,
			},
			{
				path: dashboardRoutePaths.chat,
				element: <DashboardChatsPage />,
			},
			{
				path: dashboardRoutePaths.more,
				element: <DashboardMorePage />,
			},
			{
				path: dashboardRoutePaths.logs,
				element: <DashboardLogsPage />,
			},
			{
				path: dashboardRoutePaths.settings,
				element: <Navigate to="/settings/provider" replace />,
			},
			{
				path: dashboardRoutePaths.settingsCategory,
				element: <DashboardSettingsPage />,
			},
			{
				path: "*",
				element: <RouteErrorScreen />,
			},
		],
	},
]);

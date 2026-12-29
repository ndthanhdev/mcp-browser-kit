import { DashboardMoreScreen } from "@/components/screens/dashboard-more-screen";
import { dashboardHrefs } from "@/routes/dashboard-paths";

/** Dashboard More hub page linking to Settings and Logs. */
export const DashboardMorePage = () => (
	<DashboardMoreScreen
		settingsHref={dashboardHrefs.settings}
		logsHref={dashboardHrefs.logs}
	/>
);

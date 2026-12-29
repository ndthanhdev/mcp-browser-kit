import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { EmptyState } from "@/components/elements/empty-state";

/** Placeholder Dashboard Logs page reached from More. */
export const DashboardLogsPage = () => (
	<EmptyState
		icon={<ReceiptLongIcon fontSize="inherit" />}
		title="Logs"
		description="Activity logs will appear here once logging is wired up."
	/>
);

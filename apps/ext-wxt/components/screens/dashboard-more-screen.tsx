import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import SettingsIcon from "@mui/icons-material/Settings";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export interface DashboardMoreScreenProps {
	settingsHref: string;
	logsHref: string;
}

/** Hub screen reached from the sidebar's "More" entry, listing Settings and Logs. */
export const DashboardMoreScreen = ({
	settingsHref,
	logsHref,
}: DashboardMoreScreenProps) => (
	<Box
		sx={{
			flex: 1,
			minHeight: 0,
			overflowY: "auto",
			p: 3,
		}}
	>
		<Stack
			spacing={2.5}
			sx={{
				maxWidth: 720,
			}}
		>
			<Box>
				<Typography variant="h6">More</Typography>
				<Typography variant="body2" color="text.secondary">
					Extension configuration and diagnostics.
				</Typography>
			</Box>

			<Paper
				variant="outlined"
				sx={{
					overflow: "hidden",
				}}
			>
				<List disablePadding>
					<ListItemButton component="a" href={settingsHref}>
						<ListItemIcon>
							<SettingsIcon />
						</ListItemIcon>
						<ListItemText
							primary="Settings"
							secondary="Configure LLM providers and active models."
						/>
						<ChevronRightIcon color="action" />
					</ListItemButton>

					<Divider />

					<ListItemButton component="a" href={logsHref}>
						<ListItemIcon>
							<ReceiptLongIcon />
						</ListItemIcon>
						<ListItemText
							primary="Logs"
							secondary="Inspect extension and agent activity logs."
						/>
						<ChevronRightIcon color="action" />
					</ListItemButton>
				</List>
			</Paper>
		</Stack>
	</Box>
);

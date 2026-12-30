import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import SettingsIcon from "@mui/icons-material/Settings";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

export interface DashboardMoreScreenProps {
	settingsHref: string;
	logsHref: string;
}

interface MoreTileItem {
	id: string;
	title: string;
	description: string;
	href: string;
	icon: ReactNode;
}

/** Hub screen reached from the sidebar's "More" entry, showing Settings and Logs as tiles. */
export const DashboardMoreScreen = ({
	settingsHref,
	logsHref,
}: DashboardMoreScreenProps) => {
	const items: MoreTileItem[] = [
		{
			id: "settings",
			title: "Settings",
			description: "Configure LLM providers and active models.",
			href: settingsHref,
			icon: <SettingsIcon />,
		},
		{
			id: "logs",
			title: "Logs",
			description: "Inspect extension and agent activity logs.",
			href: logsHref,
			icon: <ReceiptLongIcon />,
		},
	];

	return (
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
					maxWidth: 960,
				}}
			>
				<Box>
					<Typography variant="h6">More</Typography>
					<Typography variant="body2" color="text.secondary">
						Extension configuration and diagnostics.
					</Typography>
				</Box>

				<Box
					sx={{
						display: "grid",
						gridTemplateColumns:
							"repeat(auto-fill, minmax(min(220px, 100%), 1fr))",
						gap: 2,
					}}
				>
					{items.map((item) => (
						<Card
							key={item.id}
							variant="outlined"
							sx={(theme) => ({
								display: "flex",
								overflow: "visible",
								borderRadius: 2,
								bgcolor: "background.paper",
								transition: theme.transitions.create("border-color", {
									duration: theme.transitions.duration.shorter,
								}),
								"&:hover": {
									borderColor: "text.secondary",
								},
							})}
						>
							<CardActionArea
								component="a"
								href={item.href}
								sx={{
									height: "100%",
									borderRadius: "inherit",
									display: "flex",
									flexDirection: "column",
									alignItems: "stretch",
									justifyContent: "flex-start",
								}}
							>
								<CardContent
									sx={{
										width: "100%",
										height: "100%",
										p: 2.5,
										"&:last-child": {
											pb: 2.5,
										},
									}}
								>
									<Stack
										spacing={1.5}
										sx={{
											alignItems: "flex-start",
										}}
									>
										<Box
											sx={{
												width: 40,
												height: 40,
												borderRadius: 1.5,
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												bgcolor: "action.hover",
												color: "text.primary",
											}}
										>
											{item.icon}
										</Box>

										<Stack spacing={0.5}>
											<Typography
												variant="subtitle1"
												sx={{
													fontWeight: 600,
												}}
											>
												{item.title}
											</Typography>
											<Typography variant="body2" color="text.secondary">
												{item.description}
											</Typography>
										</Stack>
									</Stack>
								</CardContent>
							</CardActionArea>
						</Card>
					))}
				</Box>
			</Stack>
		</Box>
	);
};

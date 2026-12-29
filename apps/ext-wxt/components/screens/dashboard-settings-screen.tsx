import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
	ProviderSettingsPanel,
	type ProviderSettingsPanelProps,
} from "@/components/fragments/provider-settings-panel";

export type SettingsCategoryId = "provider";

export interface SettingsCategory {
	id: SettingsCategoryId;
	label: string;
	description: string;
}

export const SETTINGS_CATEGORIES: readonly SettingsCategory[] = [
	{
		id: "provider",
		label: "Provider",
		description:
			"Configure OpenAI-compatible LLM connections and active model.",
	},
];

export interface DashboardSettingsScreenProps
	extends ProviderSettingsPanelProps {
	activeCategory: SettingsCategoryId;
	hrefForCategory: (category: SettingsCategoryId) => string;
}

/** Categorized Settings screen for the Dashboard, starting with Provider. */
export const DashboardSettingsScreen = ({
	activeCategory,
	hrefForCategory,
	connections,
	models,
	modelsLoading,
	selectedModel,
	onSelectModel,
	onTestConnection,
	onSaveConnection,
	onDeleteConnection,
}: DashboardSettingsScreenProps) => {
	const current =
		SETTINGS_CATEGORIES.find((category) => category.id === activeCategory) ??
		SETTINGS_CATEGORIES[0];

	return (
		<Box
			sx={{
				display: "flex",
				flex: 1,
				minHeight: 0,
				overflow: "hidden",
			}}
		>
			<Box
				sx={{
					width: 220,
					flexShrink: 0,
					display: "flex",
					flexDirection: "column",
					borderRight: 1,
					borderColor: "divider",
				}}
			>
				<Box
					sx={{
						px: 2,
						py: 1.5,
					}}
				>
					<Typography variant="subtitle2">Settings</Typography>
				</Box>
				<Divider />
				<List
					dense
					sx={{
						p: 1,
					}}
				>
					{SETTINGS_CATEGORIES.map((category) => (
						<ListItemButton
							key={category.id}
							component="a"
							href={hrefForCategory(category.id)}
							selected={category.id === activeCategory}
							sx={{
								borderRadius: 1,
							}}
						>
							<ListItemText primary={category.label} />
						</ListItemButton>
					))}
				</List>
			</Box>

			<Box
				sx={{
					flex: 1,
					minWidth: 0,
					minHeight: 0,
					display: "flex",
					flexDirection: "column",
				}}
			>
				{modelsLoading ? <LinearProgress /> : null}
				<Box
					sx={{
						flex: 1,
						overflowY: "auto",
						p: 3,
					}}
				>
					<Stack
						spacing={3}
						sx={{
							maxWidth: 720,
						}}
					>
						{current ? (
							<Box>
								<Typography variant="h6">{current.label}</Typography>
								<Typography variant="body2" color="text.secondary">
									{current.description}
								</Typography>
							</Box>
						) : null}

						<ProviderSettingsPanel
							connections={connections}
							models={models}
							modelsLoading={modelsLoading}
							selectedModel={selectedModel}
							onSelectModel={onSelectModel}
							onTestConnection={onTestConnection}
							onSaveConnection={onSaveConnection}
							onDeleteConnection={onDeleteConnection}
						/>
					</Stack>
				</Box>
			</Box>
		</Box>
	);
};

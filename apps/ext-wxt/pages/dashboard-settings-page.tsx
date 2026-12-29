import { Navigate, useParams } from "react-router";
import {
	DashboardSettingsScreen,
	SETTINGS_CATEGORIES,
	type SettingsCategoryId,
} from "@/components/screens/dashboard-settings-screen";
import { useAgentSettings } from "@/hooks/use-agent-settings";
import { dashboardHrefs } from "@/routes/dashboard-paths";

const isSettingsCategory = (
	value: string | undefined,
): value is SettingsCategoryId =>
	SETTINGS_CATEGORIES.some((category) => category.id === value);

/** Categorized Dashboard Settings page wired to extension storage. */
export const DashboardSettingsPage = () => {
	const { category } = useParams();
	const {
		settings,
		models,
		modelsLoading,
		saveConnection,
		deleteConnection,
		selectModel,
		testConnection,
	} = useAgentSettings();

	if (!isSettingsCategory(category)) {
		return (
			<Navigate
				to={dashboardHrefs.settingsCategory("provider").slice(1)}
				replace
			/>
		);
	}

	return (
		<DashboardSettingsScreen
			activeCategory={category}
			hrefForCategory={dashboardHrefs.settingsCategory}
			connections={settings?.connections ?? []}
			models={models}
			modelsLoading={modelsLoading}
			selectedModel={settings?.selectedModel}
			onSelectModel={(id) => {
				void selectModel(id);
			}}
			onTestConnection={testConnection}
			onSaveConnection={(connection) => {
				void saveConnection(connection);
			}}
			onDeleteConnection={(id) => {
				void deleteConnection(id);
			}}
		/>
	);
};

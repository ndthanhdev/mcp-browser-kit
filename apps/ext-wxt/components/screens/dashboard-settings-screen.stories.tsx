import type { ModelListResult } from "@mcp-browser-kit/extension-driven-llm-provider";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	connectionsFixture,
	dashboardFrame,
	modelsFixture,
} from "@/components/story-fixtures";
import { DashboardSettingsScreen } from "./dashboard-settings-screen";

const meta = {
	title: "ext-wxt/screens/DashboardSettingsScreen",
	component: DashboardSettingsScreen,
	decorators: [
		dashboardFrame,
	],
	args: {
		activeCategory: "provider",
		hrefForCategory: (category) => `#/settings/${category}`,
		connections: connectionsFixture,
		models: modelsFixture,
		modelsLoading: false,
		selectedModel: modelsFixture[0]?.id,
		onSelectModel: fn(),
		onTestConnection: fn(
			async (): Promise<ModelListResult> => ({
				status: "ok",
				modelIds: [
					"gpt-5",
				],
			}),
		),
		onSaveConnection: fn(),
		onDeleteConnection: fn(),
	},
} satisfies Meta<typeof DashboardSettingsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

/** First run: no connections, so no model can be picked yet. */
export const FirstRun: Story = {
	args: {
		connections: [],
		models: [],
		selectedModel: undefined,
	},
};

export const Configured: Story = {};

/** Models are still being discovered from each connection. */
export const LoadingModels: Story = {
	args: {
		models: [],
		modelsLoading: true,
	},
};

/** Edit swaps a connection row for its form, inline. */
export const EditingConnection: Story = {
	play: async ({ canvas, userEvent }) => {
		const [firstEdit] = canvas.getAllByRole("button", {
			name: "Edit",
		});
		if (firstEdit) {
			await userEvent.click(firstEdit);
		}
	},
};

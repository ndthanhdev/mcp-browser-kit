import type { ModelListResult } from "@mcp-browser-kit/extension-driven-llm-provider";
import Box from "@mui/material/Box";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { connectionsFixture, modelsFixture } from "@/components/story-fixtures";
import { ProviderSettingsPanel } from "./provider-settings-panel";

const meta = {
	title: "ext-wxt/fragments/ProviderSettingsPanel",
	component: ProviderSettingsPanel,
	decorators: [
		(Story) => (
			<Box
				sx={{
					maxWidth: 680,
					p: 2,
				}}
			>
				<Story />
			</Box>
		),
	],
	args: {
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
} satisfies Meta<typeof ProviderSettingsPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstRun: Story = {
	args: {
		connections: [],
		models: [],
		selectedModel: undefined,
	},
};

export const Configured: Story = {};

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

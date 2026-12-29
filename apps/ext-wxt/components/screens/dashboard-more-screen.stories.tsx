import type { Meta, StoryObj } from "@storybook/react-vite";
import { dashboardFrame } from "@/components/story-fixtures";
import { DashboardMoreScreen } from "./dashboard-more-screen";

const meta = {
	title: "ext-wxt/screens/DashboardMoreScreen",
	component: DashboardMoreScreen,
	decorators: [
		dashboardFrame,
	],
	args: {
		settingsHref: "#/settings/provider",
		logsHref: "#/logs",
	},
} satisfies Meta<typeof DashboardMoreScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

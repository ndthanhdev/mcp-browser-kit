import type { Meta, StoryObj } from "@storybook/react-vite";
import { sidepanelFrame } from "@/components/story-fixtures";
import { RouteErrorScreen } from "./route-error-screen";

const meta = {
	title: "ext-wxt/screens/RouteErrorScreen",
	component: RouteErrorScreen,
	decorators: [
		sidepanelFrame,
	],
} satisfies Meta<typeof RouteErrorScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

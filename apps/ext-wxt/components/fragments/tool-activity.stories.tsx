import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	panelWidth,
	toolFailedItem,
	toolOkItem,
	toolPendingItem,
} from "@/components/story-fixtures";
import { ToolActivity } from "./tool-activity";

const meta = {
	title: "ext-wxt/fragments/ToolActivity",
	component: ToolActivity,
	decorators: [
		panelWidth,
	],
	args: {
		item: toolOkItem,
		expanded: false,
	},
} satisfies Meta<typeof ToolActivity>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Still running: no result yet. Toggle `expanded` to see the chevron move. */
export const Pending: Story = {
	args: {
		item: toolPendingItem,
	},
};

export const Succeeded: Story = {};

export const SucceededExpanded: Story = {
	args: {
		expanded: true,
	},
};

export const Failed: Story = {
	args: {
		item: toolFailedItem,
	},
};

export const FailedExpanded: Story = {
	args: {
		item: toolFailedItem,
		expanded: true,
	},
};

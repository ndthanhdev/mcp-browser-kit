import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	abortedItem,
	assistantItem,
	errorItem,
	panelWidth,
	toolOkItem,
	userItem,
} from "@/components/story-fixtures";
import { MessageItem } from "./message-item";

const meta = {
	title: "ext-wxt/fragments/MessageItem",
	component: MessageItem,
	decorators: [
		panelWidth,
	],
	args: {
		expanded: false,
	},
} satisfies Meta<typeof MessageItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const User: Story = {
	args: {
		item: userItem,
	},
};

export const Assistant: Story = {
	args: {
		item: assistantItem,
	},
};

export const AssistantStreaming: Story = {
	args: {
		item: {
			...assistantItem,
			content: "Looking for the search box",
			streaming: true,
		},
	},
};

export const Tool: Story = {
	args: {
		item: toolOkItem,
	},
};

export const ToolExpanded: Story = {
	args: {
		item: toolOkItem,
		expanded: true,
	},
};

export const ErrorRow: Story = {
	args: {
		item: errorItem,
	},
};

export const Aborted: Story = {
	args: {
		item: abortedItem,
	},
};

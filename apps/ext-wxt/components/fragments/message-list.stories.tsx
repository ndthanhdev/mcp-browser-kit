import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	abortedItem,
	conversationFixture,
	errorItem,
	sidepanelFrame,
	toolPendingItem,
	userItem,
} from "@/components/story-fixtures";
import { MessageList } from "./message-list";

const meta = {
	title: "ext-wxt/fragments/MessageList",
	component: MessageList,
	decorators: [
		sidepanelFrame,
	],
	args: {
		items: conversationFixture,
		typing: false,
		expandedToolIds: [],
	},
} satisfies Meta<typeof MessageList>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {
	args: {
		items: [],
	},
};

export const Conversation: Story = {};

/** The failed tool call is expanded to show its reason. */
export const WithExpandedTool: Story = {
	args: {
		expandedToolIds: [
			"tool-failed",
		],
	},
};

/** Mid-turn: a tool is still running and the working indicator shows. */
export const Working: Story = {
	args: {
		items: [
			userItem,
			toolPendingItem,
		],
		typing: true,
	},
};

/** A turn that errored, then one the user stopped. */
export const ErrorAndAborted: Story = {
	args: {
		items: [
			userItem,
			errorItem,
			{
				...userItem,
				id: "user-2",
			},
			abortedItem,
		],
	},
};

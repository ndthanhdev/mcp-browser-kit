import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	conversationFixture,
	dashboardFrame,
	sessionFixture,
	sessionsFixture,
	toolPendingItem,
	userItem,
} from "@/components/story-fixtures";
import { DashboardChatsScreen } from "./dashboard-chats-screen";

const meta = {
	title: "ext-wxt/screens/DashboardChatsScreen",
	component: DashboardChatsScreen,
	decorators: [
		dashboardFrame,
	],
	args: {
		activeSession: sessionsFixture[1],
		hasSessions: true,
		items: conversationFixture,
		typing: false,
		expandedToolIds: [],
		draft: "",
		onNewConversation: fn(),
		onDraftChange: fn(),
		onSend: fn(),
		onStop: fn(),
	},
} satisfies Meta<typeof DashboardChatsScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {
	args: {
		activeSession: undefined,
		hasSessions: false,
		items: [],
	},
};

export const NoSelection: Story = {
	args: {
		activeSession: undefined,
		hasSessions: true,
		items: [],
	},
};

export const Conversation: Story = {
	args: {
		draft: "Now open the second result.",
	},
};

export const Working: Story = {
	args: {
		activeSession: sessionFixture({
			sessionId: "session-1",
			status: "running",
		}),
		items: [
			userItem,
			toolPendingItem,
		],
		typing: true,
	},
};

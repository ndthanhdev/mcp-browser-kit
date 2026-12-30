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

/** Blank new-chat composer centered vertically in Gemini style. */
export const NewChat: Story = {
	args: {
		activeSession: undefined,
		items: [],
	},
};

export const SessionMissing: Story = {
	args: {
		activeSession: undefined,
		sessionMissing: true,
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

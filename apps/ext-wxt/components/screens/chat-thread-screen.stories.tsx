import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import {
	conversationFixture,
	sessionFixture,
	sidepanelFrame,
	toolPendingItem,
	userItem,
} from "@/components/story-fixtures";
import { ChatThreadScreen } from "./chat-thread-screen";

const meta = {
	title: "ext-wxt/screens/ChatThreadScreen",
	component: ChatThreadScreen,
	decorators: [
		sidepanelFrame,
	],
	args: {
		session: sessionFixture(),
		items: conversationFixture,
		typing: false,
		expandedToolIds: [],
		draft: "",
		chatsHref: "#",
		onOpenDashboard: fn(),
		onDraftChange: fn(),
		onSend: fn(),
		onStop: fn(),
	},
} satisfies Meta<typeof ChatThreadScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A brand-new chat, before the first message. */
export const NewChat: Story = {
	args: {
		session: sessionFixture({
			title: undefined,
		}),
		items: [],
	},
};

export const Conversation: Story = {
	args: {
		draft: "Now open the second result.",
	},
};

/** A turn is running: the working indicator shows and Stop replaces Send. */
export const Working: Story = {
	args: {
		session: sessionFixture({
			status: "running",
		}),
		items: [
			userItem,
			toolPendingItem,
		],
		typing: true,
	},
};

/** The agent could not be reached. */
export const AgentUnreachable: Story = {
	args: {
		error: "Could not reach the agent. Check the selected model in Settings.",
	},
};

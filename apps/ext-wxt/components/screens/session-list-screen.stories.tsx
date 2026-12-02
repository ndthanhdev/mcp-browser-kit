import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { sessionsFixture, sidepanelFrame } from "@/components/story-fixtures";
import { SessionListScreen } from "./session-list-screen";

const meta = {
	title: "ext-wxt/screens/SessionListScreen",
	component: SessionListScreen,
	decorators: [
		sidepanelFrame,
	],
	args: {
		sessions: sessionsFixture,
		activeSessionId: "session-2",
		backHref: "#",
		hrefForSession: (sessionId) => `#/chats/${sessionId}`,
		onNewChat: fn(),
	},
} satisfies Meta<typeof SessionListScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {
	args: {
		sessions: [],
	},
};

/** Every status, with the open chat selected. */
export const Populated: Story = {};

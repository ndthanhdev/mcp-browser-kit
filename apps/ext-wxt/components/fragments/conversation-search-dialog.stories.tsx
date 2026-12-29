import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn, within } from "storybook/test";
import { sessionsFixture } from "@/components/story-fixtures";
import { ConversationSearchDialog } from "./conversation-search-dialog";

const meta = {
	title: "ext-wxt/fragments/ConversationSearchDialog",
	component: ConversationSearchDialog,
	args: {
		open: true,
		sessions: sessionsFixture,
		activeSessionId: sessionsFixture[0]?.sessionId,
		onClose: fn(),
		onSelectSession: fn(),
		onNewConversation: fn(),
	},
} satisfies Meta<typeof ConversationSearchDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const OpenWithSessions: Story = {};

export const EmptyHistory: Story = {
	args: {
		sessions: [],
		activeSessionId: undefined,
	},
};

export const FilteredSearch: Story = {
	play: async ({ userEvent }) => {
		const dialog = within(document.body).getByRole("dialog", {
			name: "Search conversations",
		});
		const input = within(dialog).getByRole("textbox", {
			name: "Search conversations",
		});
		await userEvent.type(input, "newsletter");
	},
};

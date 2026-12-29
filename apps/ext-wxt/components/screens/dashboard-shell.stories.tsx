import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { dashboardFrame, sessionsFixture } from "@/components/story-fixtures";
import { DashboardShell } from "./dashboard-shell";

const meta = {
	title: "ext-wxt/screens/DashboardShell",
	component: DashboardShell,
	decorators: [
		dashboardFrame,
	],
	args: {
		activeSection: "chats",
		sessions: sessionsFixture,
		activeSessionId: sessionsFixture[1]?.sessionId,
		collapsed: false,
		homeHref: "#/chats",
		moreHref: "#/more",
		settingsHref: "#/settings/provider",
		hrefForSession: (id) => `#/chats/${id}`,
		onToggleCollapsed: fn(),
		onOpenSearch: fn(),
		onNewConversation: fn(),
		onDeleteSession: fn(),
		children: (
			<Box
				sx={{
					p: 3,
				}}
			>
				<Typography variant="body2" color="text.secondary">
					Main workspace content renders here.
				</Typography>
			</Box>
		),
	},
} satisfies Meta<typeof DashboardShell>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ExpandedChats: Story = {};

export const ExpandedEmptyHistory: Story = {
	args: {
		sessions: [],
		activeSessionId: undefined,
	},
};

export const CollapsedRail: Story = {
	args: {
		collapsed: true,
	},
};

/** Hovering the brand icon in the collapsed rail reveals the expand icon. */
export const CollapsedRailHoverExpand: Story = {
	args: {
		collapsed: true,
	},
	play: async ({ canvas, userEvent }) => {
		const expandButton = canvas.getByRole("button", {
			name: "Expand sidebar",
		});
		await userEvent.hover(expandButton);
	},
};

export const MoreActive: Story = {
	args: {
		activeSection: "more",
	},
};

export const SettingsActive: Story = {
	args: {
		activeSection: "settings",
	},
};

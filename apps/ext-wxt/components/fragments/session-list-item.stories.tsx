import List from "@mui/material/List";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn, within } from "storybook/test";
import { sessionFixture } from "@/components/story-fixtures";
import { SessionListItem } from "./session-list-item";

const meta = {
	title: "ext-wxt/fragments/SessionListItem",
	component: SessionListItem,
	decorators: [
		(Story) => (
			<List
				dense
				disablePadding
				sx={{
					width: 360,
				}}
			>
				<Story />
			</List>
		),
	],
	args: {
		session: sessionFixture(),
		selected: false,
		href: "#",
	},
} satisfies Meta<typeof SessionListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Idle chats show no status chip. */
export const Idle: Story = {};

export const Running: Story = {
	args: {
		session: sessionFixture({
			status: "running",
		}),
	},
};

export const ErrorStatus: Story = {
	args: {
		session: sessionFixture({
			status: "error",
		}),
	},
};

export const Ended: Story = {
	args: {
		session: sessionFixture({
			status: "ended",
		}),
	},
};

export const Selected: Story = {
	args: {
		selected: true,
	},
};

export const Deletable: Story = {
	args: {
		onDelete: fn(),
	},
};

export const MenuOpen: Story = {
	args: {
		onDelete: fn(),
	},
	play: async ({ canvas, userEvent }) => {
		const actions = canvas.getByRole("button", {
			name: "Thread actions",
		});
		await userEvent.click(actions);
	},
};

export const ConfirmDelete: Story = {
	args: {
		onDelete: fn(),
	},
	play: async ({ canvas, userEvent }) => {
		const actions = canvas.getByRole("button", {
			name: "Thread actions",
		});
		await userEvent.click(actions);
		const deleteItem = within(document.body).getByRole("menuitem", {
			name: "Delete",
		});
		await userEvent.click(deleteItem);
	},
};

/** Untitled chats fall back to "New chat"; long titles truncate. */
export const UntitledAndLong: Story = {
	render: (args) => (
		<>
			<SessionListItem
				{...args}
				session={sessionFixture({
					sessionId: "untitled",
					title: undefined,
				})}
			/>
			<SessionListItem
				{...args}
				session={sessionFixture({
					sessionId: "long",
					title:
						"Find every open issue labelled bug in the repository and summarise them by area",
				})}
			/>
		</>
	),
};

import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { panelWidth } from "@/components/story-fixtures";
import { Composer } from "./composer";

const meta = {
	title: "ext-wxt/fragments/Composer",
	component: Composer,
	decorators: [
		panelWidth,
	],
	args: {
		running: false,
		draft: "",
		onDraftChange: fn(),
		onSend: fn(),
		onStop: fn(),
	},
} satisfies Meta<typeof Composer>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Send stays disabled until there is something to send. */
export const Empty: Story = {};

/** Elevated Gemini-style single-row pill shown when centered on empty threads. */
export const Elevated: Story = {
	args: {
		elevated: true,
	},
};

export const WithDraft: Story = {
	args: {
		draft: "Open the pricing page and compare the plans.",
	},
};

export const Multiline: Story = {
	args: {
		draft:
			"1. Open the pricing page.\n2. Compare the starter and pro tiers.\n3. Summarise the differences in a short table.",
	},
};

/** A turn is in flight, so Stop replaces Send. */
export const Running: Story = {
	args: {
		running: true,
	},
};

/** No session yet, or the agent is unreachable. */
export const Disabled: Story = {
	args: {
		draft: "Open the pricing page and compare the plans.",
		disabled: true,
	},
};

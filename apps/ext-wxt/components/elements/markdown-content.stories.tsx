import type { Meta, StoryObj } from "@storybook/react-vite";
import { panelWidth } from "@/components/story-fixtures";
import { MarkdownContent } from "./markdown-content";

const meta = {
	title: "ext-wxt/elements/MarkdownContent",
	component: MarkdownContent,
	decorators: [
		panelWidth,
	],
} satisfies Meta<typeof MarkdownContent>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every block the renderer styles, at chat-sized spacing. */
export const KitchenSink: Story = {
	args: {
		content: [
			"## Heading",
			"",
			"A paragraph with **bold**, _emphasis_, `inline code` and a [link](https://example.com).",
			"",
			"- Unordered item",
			"- Another item",
			"",
			"1. Ordered item",
			"2. Another item",
			"",
			"> A quoted note from the page.",
			"",
			"```json",
			'{ "tabId": 42, "selector": "#submit" }',
			"```",
			"",
			"| Field | Value |",
			"| --- | --- |",
			"| Status | ok |",
			"",
			"---",
			"",
			"Done.",
		].join("\n"),
	},
};

/** A single line, as most assistant replies are. */
export const Plain: Story = {
	args: {
		content: "The search box is filled in and submitted.",
	},
};

/** The caret trails the last block while text is still arriving. */
export const Streaming: Story = {
	args: {
		content: "Reading the page to find the **search box**",
		streaming: true,
	},
};

/** Raw HTML in the source is shown as text, never rendered. */
export const RawHtmlIgnored: Story = {
	args: {
		content: 'Before <b>bold?</b> <img src="x" onerror="alert(1)"> after.',
	},
};

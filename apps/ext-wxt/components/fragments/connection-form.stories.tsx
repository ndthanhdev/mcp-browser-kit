import type { ModelListResult } from "@mcp-browser-kit/extension-driven-llm-provider";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { connectionsFixture, panelWidth } from "@/components/story-fixtures";
import { ConnectionForm } from "./connection-form";

const testOk = fn(
	async (): Promise<ModelListResult> => ({
		status: "ok",
		modelIds: [
			"gpt-5",
			"gpt-5-mini",
		],
	}),
);

const testFailed = fn(
	async (): Promise<ModelListResult> => ({
		status: "failed",
		message: "401 Unauthorized",
	}),
);

const meta = {
	title: "ext-wxt/fragments/ConnectionForm",
	component: ConnectionForm,
	decorators: [
		panelWidth,
	],
	args: {
		takenIds: connectionsFixture.map((connection) => connection.id),
		onTest: testOk,
		onSave: fn(),
	},
} satisfies Meta<typeof ConnectionForm>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Adding a connection starts from a preset picker. */
export const AddNew: Story = {};

/** Editing skips the preset picker and offers Cancel. */
export const Editing: Story = {
	args: {
		initial: connectionsFixture[0],
		onCancel: fn(),
	},
};

export const TestSucceeded: Story = {
	args: {
		...Editing.args,
		onTest: testOk,
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", {
				name: "Test",
			}),
		);
		await canvas.findByText(/Connected/);
	},
};

export const TestFailed: Story = {
	args: {
		...Editing.args,
		onTest: testFailed,
	},
	play: async ({ canvas, userEvent }) => {
		await userEvent.click(
			canvas.getByRole("button", {
				name: "Test",
			}),
		);
		await canvas.findByText(/Could not list models/);
	},
};

/** An invalid base URL shows inline and blocks both Test and Save. */
export const InvalidBaseUrl: Story = {
	args: {
		initial: {
			...connectionsFixture[0],
			baseUrl: "not a url",
		},
		onCancel: fn(),
	},
};

import type { AgentSession } from "@mcp-browser-kit/core-extension";
import type { Connection } from "@mcp-browser-kit/extension-driven-llm-provider";
import Box from "@mui/material/Box";
import type { Decorator } from "@storybook/react-vite";
import type { ThreadItem } from "@/types/thread-item";

/**
 * Shared sample data and frames for ext-wxt stories. Times are relative to
 * load so labels like "5 min ago" stay meaningful whenever the story is opened.
 */

const minutesAgo = (minutes: number) => Date.now() - minutes * 60_000;

/** Fixed-width parent for components that size themselves to their container. */
export const panelWidth: Decorator = (Story) => (
	<Box
		sx={{
			width: 360,
		}}
	>
		<Story />
	</Box>
);

/** A sidepanel-sized shell, matching `routes/sidepanel-layout.tsx`. */
export const sidepanelFrame: Decorator = (Story) => (
	<Box
		sx={{
			width: 360,
			height: 600,
			display: "flex",
			flexDirection: "column",
			overflow: "hidden",
			border: 1,
			borderColor: "divider",
			bgcolor: "background.default",
		}}
	>
		<Story />
	</Box>
);

/** A full-tab dashboard-sized shell, matching `routes/dashboard-layout.tsx`. */
export const dashboardFrame: Decorator = (Story) => (
	<Box
		sx={{
			width: 1024,
			height: 680,
			display: "flex",
			flexDirection: "column",
			overflow: "hidden",
			border: 1,
			borderColor: "divider",
			bgcolor: "background.default",
		}}
	>
		<Story />
	</Box>
);

export const sessionFixture = (
	overrides: Partial<AgentSession> = {},
): AgentSession => ({
	sessionId: "session-1",
	status: "idle",
	title: "Compare laptop prices",
	createdAt: minutesAgo(30),
	updatedAt: minutesAgo(5),
	...overrides,
});

export const sessionsFixture: AgentSession[] = [
	sessionFixture({
		sessionId: "session-1",
		status: "running",
		title: "Compare laptop prices",
		updatedAt: minutesAgo(1),
	}),
	sessionFixture({
		sessionId: "session-2",
		status: "idle",
		title: "Fill in the newsletter form",
		updatedAt: minutesAgo(45),
	}),
	sessionFixture({
		sessionId: "session-3",
		status: "error",
		title: "Summarise the release notes",
		updatedAt: minutesAgo(180),
	}),
	sessionFixture({
		sessionId: "session-4",
		status: "ended",
		title: undefined,
		updatedAt: minutesAgo(60 * 26),
	}),
];

export const userItem: Extract<
	ThreadItem,
	{
		kind: "user";
	}
> = {
	kind: "user",
	id: "user-1",
	at: minutesAgo(4),
	content: "Search Google for hello world and tell me the top result.",
};

export const toolOkItem: Extract<
	ThreadItem,
	{
		kind: "tool";
	}
> = {
	kind: "tool",
	id: "tool-ok",
	at: minutesAgo(4),
	toolName: "fillTextToElement",
	args: [
		"tab-42",
		"1.3.2",
		"hello world",
	],
	ok: true,
	result: "ok",
};

export const toolFailedItem: Extract<
	ThreadItem,
	{
		kind: "tool";
	}
> = {
	kind: "tool",
	id: "tool-failed",
	at: minutesAgo(3),
	toolName: "clickOnElement",
	args: [
		"tab-42",
		"1.4.7",
	],
	ok: false,
	reason: "Element 1.4.7 is no longer attached to the page.",
};

export const toolPendingItem: Extract<
	ThreadItem,
	{
		kind: "tool";
	}
> = {
	kind: "tool",
	id: "tool-pending",
	at: minutesAgo(3),
	toolName: "getReadableElements",
	args: [
		"tab-42",
	],
};

export const assistantItem: Extract<
	ThreadItem,
	{
		kind: "assistant";
	}
> = {
	kind: "assistant",
	id: "assistant-1",
	at: minutesAgo(2),
	content:
		'The top result for **"hello world"** is the [Wikipedia article](https://en.wikipedia.org/wiki/%22Hello,_World!%22_program) on the classic first program.',
	streaming: false,
};

export const errorItem: Extract<
	ThreadItem,
	{
		kind: "error";
	}
> = {
	kind: "error",
	id: "error-1",
	at: minutesAgo(1),
	message: "The model provider returned 429 Too Many Requests.",
};

export const abortedItem: Extract<
	ThreadItem,
	{
		kind: "aborted";
	}
> = {
	kind: "aborted",
	id: "aborted-1",
	at: minutesAgo(1),
};

/** A finished turn: question, tool calls (one failed and retried), answer. */
export const conversationFixture: ThreadItem[] = [
	userItem,
	toolOkItem,
	toolFailedItem,
	{
		...toolOkItem,
		id: "tool-retry",
		toolName: "hitEnterOnElement",
	},
	assistantItem,
];

export const connectionsFixture: Connection[] = [
	{
		id: "openai",
		name: "OpenAI",
		baseUrl: "https://api.openai.com/v1",
		apiKey: "sk-example",
	},
	{
		id: "ollama",
		name: "Ollama",
		baseUrl: "http://localhost:11434/v1",
		models: [
			"llama3.1",
		],
	},
];

export const modelsFixture = [
	{
		id: "openai:gpt-5",
		label: "gpt-5 · OpenAI",
	},
	{
		id: "openai:gpt-5-mini",
		label: "gpt-5-mini · OpenAI",
	},
	{
		id: "ollama:llama3.1",
		label: "llama3.1 · Ollama",
	},
];

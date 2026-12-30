import type { AgentSession } from "@mcp-browser-kit/core-extension";
import { describe, expect, it, vi } from "vitest";
import {
	type StartSessionClient,
	startSessionWithMessage,
} from "./start-session";

const makeSession = (sessionId = "session-1"): AgentSession => ({
	sessionId,
	status: "idle",
	createdAt: 1_000,
	updatedAt: 1_000,
});

const makeClient = (
	overrides: Partial<StartSessionClient> = {},
): StartSessionClient => ({
	createSession: vi.fn(async () => makeSession()),
	sendMessage: vi.fn(async () => undefined),
	endSession: vi.fn(async () => undefined),
	...overrides,
});

describe("startSessionWithMessage", () => {
	it("does not create a session when the message is blank or whitespace", async () => {
		const client = makeClient();

		await expect(startSessionWithMessage("", client)).resolves.toBeUndefined();
		await expect(
			startSessionWithMessage("   \n\t  ", client),
		).resolves.toBeUndefined();

		expect(client.createSession).not.toHaveBeenCalled();
		expect(client.sendMessage).not.toHaveBeenCalled();
		expect(client.endSession).not.toHaveBeenCalled();
	});

	it("creates a session and sends the first message", async () => {
		const created = makeSession("session-42");
		const client = makeClient({
			createSession: vi.fn(async () => created),
		});

		const result = await startSessionWithMessage("Hello agent", client);

		expect(result).toBe(created);
		expect(client.createSession).toHaveBeenCalledTimes(1);
		expect(client.sendMessage).toHaveBeenCalledWith({
			sessionId: "session-42",
			message: {
				content: "Hello agent",
			},
		});
		expect(client.endSession).not.toHaveBeenCalled();
	});

	it("cleans up the newly created empty session if sendMessage fails", async () => {
		const created = makeSession("session-orphan");
		const failure = new Error("Agent disconnected");
		const client = makeClient({
			createSession: vi.fn(async () => created),
			sendMessage: vi.fn(async () => {
				throw failure;
			}),
		});

		await expect(startSessionWithMessage("Hello", client)).rejects.toThrow(
			"Agent disconnected",
		);

		expect(client.endSession).toHaveBeenCalledWith("session-orphan");
	});

	it("still surfaces the original sendMessage error if cleanup fails", async () => {
		const created = makeSession("session-orphan");
		const client = makeClient({
			createSession: vi.fn(async () => created),
			sendMessage: vi.fn(async () => {
				throw new Error("Send failed");
			}),
			endSession: vi.fn(async () => {
				throw new Error("Cleanup failed");
			}),
		});

		await expect(startSessionWithMessage("Hello", client)).rejects.toThrow(
			"Send failed",
		);

		expect(client.endSession).toHaveBeenCalledWith("session-orphan");
	});

	it("propagates createSession failures without calling sendMessage or endSession", async () => {
		const client = makeClient({
			createSession: vi.fn(async () => {
				throw new Error("Create failed");
			}),
		});

		await expect(startSessionWithMessage("Hello", client)).rejects.toThrow(
			"Create failed",
		);

		expect(client.sendMessage).not.toHaveBeenCalled();
		expect(client.endSession).not.toHaveBeenCalled();
	});
});

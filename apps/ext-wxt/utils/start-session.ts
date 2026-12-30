import type {
	AgentSendMessageParams,
	AgentSession,
} from "@mcp-browser-kit/core-extension";

export interface StartSessionClient {
	createSession: () => Promise<AgentSession>;
	sendMessage: (params: AgentSendMessageParams) => Promise<void>;
	endSession: (sessionId: string) => Promise<void>;
}

/**
 * Lazily create a session and immediately submit its first user message.
 *
 * Returns `undefined` when `content` is blank without creating a session. If
 * `sendMessage` fails after `createSession` succeeds, performs a best-effort
 * `endSession` cleanup so no orphaned empty thread remains.
 */
export const startSessionWithMessage = async (
	content: string,
	client: StartSessionClient,
): Promise<AgentSession | undefined> => {
	if (!content.trim()) {
		return undefined;
	}
	const session = await client.createSession();
	try {
		await client.sendMessage({
			sessionId: session.sessionId,
			message: {
				content,
			},
		});
	} catch (cause) {
		await client.endSession(session.sessionId).catch(() => undefined);
		throw cause;
	}
	return session;
};

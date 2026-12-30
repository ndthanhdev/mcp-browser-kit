import type {
	AgentProgressEvent,
	AgentSession,
} from "@mcp-browser-kit/core-extension";
import { AgentRpcClient } from "@mcp-browser-kit/extension-driving-agent-rpc";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ThreadItem } from "@/types/thread-item";
import { startSessionWithMessage as startSessionWithMessageClient } from "@/utils/start-session";
import {
	applyAgentEvent,
	buildThread,
	emptyThread,
	type ThreadState,
} from "@/utils/thread-items";

/**
 * One client per sidepanel document; a client per component would open a port
 * and an agent subscription per component.
 */
const client = new AgentRpcClient();

/** Sessions plus their loading state, for the chats list. */
export const useAgentSessions = () => {
	const [sessions, setSessions] = useState<AgentSession[]>();
	const [error, setError] = useState<string>();

	const refresh = useCallback(async () => {
		try {
			setSessions(await client.listSessions());
			setError(undefined);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : String(cause));
			// `undefined` means "still loading" to callers.
			setSessions((current) => current ?? []);
		}
	}, []);

	useEffect(() => {
		void refresh();

		const unsubscribe = client.subscribe((event) => {
			if (
				event.type === "session-created" ||
				event.type === "session-updated" ||
				event.type === "session-ended"
			) {
				void refresh();
			}
		});
		// The background may have restarted and lost every session.
		const unsubscribeReconnect = client.onReconnect(() => {
			void refresh();
		});

		return () => {
			unsubscribe();
			unsubscribeReconnect();
		};
	}, [
		refresh,
	]);

	const createSession = useCallback(async () => {
		const session = await client.createSession();
		await refresh();
		return session;
	}, [
		refresh,
	]);

	const startSessionWithMessage = useCallback(
		async (content: string) => {
			const session = await startSessionWithMessageClient(content, client);
			if (session) {
				await refresh();
			}
			return session;
		},
		[
			refresh,
		],
	);

	const deleteSession = useCallback(
		async (sessionId: string) => {
			await client.endSession(sessionId);
			await refresh();
		},
		[
			refresh,
		],
	);

	return {
		/** `undefined` until the first read completes. */
		sessions,
		error,
		createSession,
		startSessionWithMessage,
		deleteSession,
		refresh,
	};
};

/** One session's transcript, hydrated from history then kept live. */
export const useAgentThread = (sessionId: string | undefined) => {
	const [session, setSession] = useState<AgentSession>();
	const [thread, setThread] = useState<ThreadState>(emptyThread);
	const [error, setError] = useState<string>();
	const [hydration, setHydration] = useState<{
		done: boolean;
		sessionId: string | undefined;
	}>({
		done: false,
		sessionId: undefined,
	});

	const hydrate = useCallback(
		async (isCancelled: () => boolean = () => false) => {
			if (!sessionId) {
				if (isCancelled()) {
					return;
				}
				// Nothing to hydrate in draft mode, but this still counts as settled.
				setSession(undefined);
				setThread(emptyThread());
				setError(undefined);
				setHydration({
					done: true,
					sessionId: undefined,
				});
				return;
			}
			setHydration({
				done: false,
				sessionId,
			});
			try {
				const [history, current] = await Promise.all([
					client.getHistory(sessionId),
					client.getSession(sessionId),
				]);
				if (isCancelled()) {
					return;
				}
				setThread(buildThread(history));
				setSession(current);
				setError(undefined);
			} catch (cause) {
				if (isCancelled()) {
					return;
				}
				setError(cause instanceof Error ? cause.message : String(cause));
			} finally {
				if (!isCancelled()) {
					setHydration({
						done: true,
						sessionId,
					});
				}
			}
		},
		[
			sessionId,
		],
	);

	useEffect(() => {
		let cancelled = false;
		void hydrate(() => cancelled);
		return () => {
			cancelled = true;
		};
	}, [
		hydrate,
	]);

	useEffect(() => {
		if (!sessionId) {
			return;
		}
		let cancelled = false;

		const unsubscribe = client.subscribe((event: AgentProgressEvent) => {
			if (event.sessionId !== sessionId) {
				return;
			}
			if (event.type === "session-updated") {
				setSession(event.session);
				return;
			}
			if (event.type === "session-ended") {
				setSession(undefined);
				return;
			}
			setThread((current) => applyAgentEvent(current, event));
		});
		const unsubscribeReconnect = client.onReconnect(() => {
			void hydrate(() => cancelled);
		});

		return () => {
			cancelled = true;
			unsubscribe();
			unsubscribeReconnect();
		};
	}, [
		sessionId,
		hydrate,
	]);

	const sendMessage = useCallback(
		async (content: string) => {
			if (!(sessionId && content.trim())) {
				return;
			}
			await client.sendMessage({
				sessionId,
				message: {
					content,
				},
			});
		},
		[
			sessionId,
		],
	);

	const cancel = useCallback(async () => {
		if (sessionId) {
			await client.cancel(sessionId);
		}
	}, [
		sessionId,
	]);

	const currentSession =
		sessionId !== undefined && session?.sessionId === sessionId
			? session
			: undefined;
	const hydrated = hydration.done && hydration.sessionId === sessionId;
	const items: ThreadItem[] =
		hydration.sessionId === sessionId ? thread.items : [];
	const currentError = hydration.sessionId === sessionId ? error : undefined;

	return {
		session: currentSession,
		items,
		/** True while a turn is in flight — drives the typing indicator. */
		typing: useMemo(
			() => currentSession?.status === "running",
			[
				currentSession,
			],
		),
		hydrated,
		error: currentError,
		sendMessage,
		cancel,
	};
};

export { client as agentClient };

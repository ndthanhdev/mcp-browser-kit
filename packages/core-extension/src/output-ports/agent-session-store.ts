import type { ModelMessage } from "ai";
import type { AgentProgressEvent, AgentSession } from "../types";

/** Durable snapshot of one agent session stored across worker restarts. */
export interface PersistedAgentSession {
	session: AgentSession;
	messages: ModelMessage[];
	history: AgentProgressEvent[];
}

/**
 * Driven persistence contract for {@link import("../core").BrowserAgentUseCase}.
 *
 * Implementations store and retrieve per-session transcripts (e.g. IndexedDB
 * in extension backgrounds) so chat history survives MV3 service worker restarts.
 */
export interface AgentSessionStoreOutputPort {
	loadAll(): Promise<PersistedAgentSession[]>;
	save(entry: PersistedAgentSession): Promise<void>;
	delete(sessionId: string): Promise<void>;
}

export const AgentSessionStoreOutputPort = Symbol.for(
	"AgentSessionStoreOutputPort",
);

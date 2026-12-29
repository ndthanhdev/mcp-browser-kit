import { type ModelMessage, stepCountIs, ToolLoopAgent } from "ai";
import { inject, injectable, optional } from "inversify";
import type {
	AgentEventListener,
	AgentUnsubscribe,
	BrowserAgentInputPort,
} from "../input-ports/browser-agent";
import { ExtensionToolCallInputPort } from "../input-ports/extension-tool-call";
import {
	AgentSessionStoreOutputPort,
	type PersistedAgentSession,
} from "../output-ports/agent-session-store";
import { LlmProviderOutputPort } from "../output-ports/llm-provider";
import { LoggerFactoryOutputPort } from "../output-ports/logger-factory";
import type {
	AgentCreateSessionParams,
	AgentProgressEvent,
	AgentSendMessageParams,
	AgentSession,
	AgentTarget,
	ExtensionToolName,
} from "../types";
import { createBrowserAgentTools } from "./browser-agent-tools";

/** System instructions handed to the agent loop for every turn. */
const SYSTEM_PROMPT = `You are a browser agent operating a live web browser through the provided tools.
Use the tools to observe and act on tabs on the user's behalf. Prefer the readable
element tools (getReadableElements / clickOnElement / fillTextToElement) over pixel
coordinates. When a tab is not specified, the session's target tab is used. Be concise.
Some steps are human-only: CAPTCHA / "I'm not a robot" checks, 2FA codes, and file inputs
("Choose file" / "Browse" / "Upload" buttons — browsers block setting files from code).
For those, call showHumanHint first with the element's readablePath; never click them,
fill them, or work around them with JavaScript. After showHumanHint, stop and tell the
user what to do — do not click, retry, or submit that step yourself.`;

/** Names the session's target tab, so "this page" resolves to it rather than the active tab. */
const withTarget = (prompt: string, target?: AgentTarget): string =>
	target?.tabId
		? `${prompt}\n\nThe session's target tab is tabId ${target.tabId}${target.windowId ? ` (windowId ${target.windowId})` : ""}; "this tab" / "this page" means it, even when another tab is active.`
		: prompt;

/** Stop the tool loop after this many steps to bound runaway turns. */
const MAX_STEPS = 32;

/** Maximum character length for auto-derived session titles. */
const MAX_TITLE_LENGTH = 60;

/** Derive a concise session title from the first user message. */
const deriveSessionTitle = (content: string): string | undefined => {
	const normalized = content.trim().replace(/\s+/gu, " ");
	if (!normalized) {
		return undefined;
	}
	if (normalized.length <= MAX_TITLE_LENGTH) {
		return normalized;
	}
	return `${normalized.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`;
};

/** Internal per-session bookkeeping held in the registry. */
interface SessionEntry {
	session: AgentSession;
	/** The agent is stateless; this session's conversation transcript lives here. */
	messages: ModelMessage[];
	/** Replayable durable transcript (excludes transient assistant deltas). */
	history: AgentProgressEvent[];
	/** Aborts the in-flight turn, if any. */
	abortController?: AbortController;
}

/** Event `type`s persisted to `history` — the durable, replayable subset. */
const DURABLE_EVENT_TYPES = new Set<AgentProgressEvent["type"]>([
	"session-created",
	"session-updated",
	"session-ended",
	"user-message",
	"turn-started",
	// Only the final `done` messages: deltas go through `emitTransient`.
	"assistant-message",
	"tool-call",
	"tool-result",
	"turn-completed",
	"aborted",
	"error",
]);

/**
 * Core wrap of the AI SDK v7 `ToolLoopAgent` (`ai`). Fulfils the
 * {@link BrowserAgentInputPort}: owns the agent loop, session registry,
 * optional persistence via {@link AgentSessionStoreOutputPort}, and event
 * mapping; the model/provider sits behind the driven
 * {@link LlmProviderOutputPort}, and tools act through the existing
 * {@link ExtensionToolCallInputPort}.
 *
 * `ToolLoopAgent` is a pure-JS tool-calling loop (no sandbox/subprocess), so this
 * runs inside the MV3 background service worker. The agent is stateless, so each
 * {@link AgentSession} owns its own `ModelMessage[]` transcript here; a fresh
 * `ToolLoopAgent` is built per turn so the per-turn tools (which close over the
 * session's event sink + tab/window defaults) take effect.
 */
@injectable()
export class BrowserAgentUseCase implements BrowserAgentInputPort {
	private readonly logger;
	private readonly sessions = new Map<string, SessionEntry>();
	private readonly listeners = new Set<AgentEventListener>();
	private readonly persistQueues = new Map<string, Promise<void>>();
	private hydrationPromise?: Promise<void>;

	constructor(
		@inject(ExtensionToolCallInputPort)
		private readonly toolCall: ExtensionToolCallInputPort,
		@inject(LlmProviderOutputPort)
		private readonly llmProvider: LlmProviderOutputPort,
		@inject(LoggerFactoryOutputPort)
		loggerFactory: LoggerFactoryOutputPort,
		@optional()
		@inject(AgentSessionStoreOutputPort)
		private readonly sessionStore?: AgentSessionStoreOutputPort,
	) {
		this.logger = loggerFactory.create("BrowserAgentUseCase");
	}

	/** Lazily hydrate persisted sessions once per worker lifetime. */
	private ensureHydrated(): Promise<void> {
		if (!this.sessionStore) {
			return Promise.resolve();
		}
		if (!this.hydrationPromise) {
			this.hydrationPromise = this.hydrateFromStore();
		}
		return this.hydrationPromise;
	}

	private async hydrateFromStore(): Promise<void> {
		if (!this.sessionStore) {
			return;
		}
		try {
			const persisted = await this.sessionStore.loadAll();
			for (const item of persisted) {
				if (this.sessions.has(item.session.sessionId)) {
					continue;
				}
				const wasRunning = item.session.status === "running";
				const session: AgentSession = wasRunning
					? {
							...item.session,
							status: "idle",
						}
					: item.session;
				const entry: SessionEntry = {
					session,
					messages: [
						...item.messages,
					],
					history: [
						...item.history,
					],
				};
				this.sessions.set(session.sessionId, entry);
				if (wasRunning) {
					await this.persistEntry(entry);
				}
			}
		} catch (error) {
			this.logger.error("Failed to hydrate persisted agent sessions", error);
		}
	}

	private toPersisted(entry: SessionEntry): PersistedAgentSession {
		return {
			session: {
				...entry.session,
			},
			messages: [
				...entry.messages,
			],
			history: [
				...entry.history,
			],
		};
	}

	/** Serialize persistence per session so rapid durable events never race. */
	private persistEntry(entry: SessionEntry): Promise<void> {
		const store = this.sessionStore;
		if (!store) {
			return Promise.resolve();
		}
		const sessionId = entry.session.sessionId;
		const snapshot = this.toPersisted(entry);
		const prev = this.persistQueues.get(sessionId) ?? Promise.resolve();
		const next = prev
			.catch(() => undefined)
			.then(async () => {
				if (!this.sessions.has(sessionId)) {
					return;
				}
				await store.save(snapshot);
			})
			.catch((error: unknown) => {
				this.logger.error("Failed to persist agent session", error);
			});
		this.persistQueues.set(sessionId, next);
		return next;
	}

	private deletePersisted(sessionId: string): Promise<void> {
		const store = this.sessionStore;
		if (!store) {
			return Promise.resolve();
		}
		const prev = this.persistQueues.get(sessionId) ?? Promise.resolve();
		const next = prev
			.catch(() => undefined)
			.then(async () => {
				await store.delete(sessionId);
			})
			.catch((error: unknown) => {
				this.logger.error("Failed to delete persisted agent session", error);
			})
			.finally(() => {
				if (this.persistQueues.get(sessionId) === next) {
					this.persistQueues.delete(sessionId);
				}
			});
		this.persistQueues.set(sessionId, next);
		return next;
	}

	createSession = async (
		params?: AgentCreateSessionParams,
	): Promise<AgentSession> => {
		await this.ensureHydrated();
		const now = Date.now();
		const session: AgentSession = {
			sessionId: crypto.randomUUID(),
			status: "idle",
			target: params?.target,
			title: params?.title,
			createdAt: now,
			updatedAt: now,
		};
		const entry: SessionEntry = {
			session,
			messages: [],
			history: [],
		};
		this.sessions.set(session.sessionId, entry);
		this.emit({
			type: "session-created",
			sessionId: session.sessionId,
			at: now,
			session,
		});
		await this.persistEntry(entry);
		this.logger.info("session created", {
			sessionId: session.sessionId,
		});
		return session;
	};

	endSession = async (sessionId: string): Promise<void> => {
		await this.ensureHydrated();
		const entry = this.sessions.get(sessionId);
		if (!entry) return;
		entry.abortController?.abort();
		this.sessions.delete(sessionId);
		await this.deletePersisted(sessionId);
		this.emit({
			type: "session-ended",
			sessionId,
			at: Date.now(),
		});
	};

	sendMessage = async (params: AgentSendMessageParams): Promise<void> => {
		await this.ensureHydrated();
		const { sessionId, message } = params;
		const entry = this.sessions.get(sessionId);
		if (!entry) {
			throw new Error(`Unknown session: ${sessionId}`);
		}
		const turnId = `${sessionId}:${Date.now()}`;
		const now = Date.now();
		if (!entry.session.title) {
			const derivedTitle = deriveSessionTitle(message.content);
			if (derivedTitle) {
				entry.session = {
					...entry.session,
					title: derivedTitle,
				};
			}
		}
		entry.messages.push({
			role: "user",
			content: message.content,
		});
		this.setStatus(entry, "running");
		this.emit({
			type: "user-message",
			sessionId,
			turnId,
			at: now,
			content: message.content,
		});
		this.emit({
			type: "turn-started",
			sessionId,
			turnId,
			at: Date.now(),
		});

		// Resolve once the turn is *accepted*: kick off the stream loop without
		// awaiting completion (the input port contract). Progress is reported async.
		void this.runTurn(entry, turnId);
	};

	/** What the connected extension supports, or nothing (offer all tools) when it cannot say. */
	private async toolSupport(): Promise<{
		availableTools?: ExtensionToolName[];
		manifestVersion?: number;
	}> {
		try {
			const context = await this.toolCall.getExtensionContext();
			return {
				availableTools: context.availableTools,
				manifestVersion: context.extensionInfo.manifestVersion,
			};
		} catch (error) {
			this.logger.warn("Could not read tool support; offering all", error);
			return {};
		}
	}

	/** Drive one agent turn and map its stream to progress events. */
	private async runTurn(entry: SessionEntry, turnId: string): Promise<void> {
		const { sessionId } = entry.session;
		const abortController = new AbortController();
		entry.abortController = abortController;

		// Tools bound to this session's tool-event sink + target defaults. These are
		// passed to the per-turn agent and auto-executed by the loop.
		const tools = createBrowserAgentTools(
			this.toolCall,
			{
				onToolCall: (toolName, args) =>
					this.emit({
						type: "tool-call",
						sessionId,
						turnId,
						at: Date.now(),
						toolName,
						args,
					}),
				onToolResult: (toolName, outcome) =>
					this.emit({
						type: "tool-result",
						sessionId,
						turnId,
						at: Date.now(),
						toolName,
						ok: outcome.ok,
						result: outcome.result,
						reason: outcome.reason,
					}),
			},
			{
				defaultTabId: entry.session.target?.tabId,
				defaultWindowId: entry.session.target?.windowId,
				...(await this.toolSupport()),
			},
		);

		try {
			const agent = new ToolLoopAgent({
				model: await this.llmProvider.getModel(),
				instructions: withTarget(SYSTEM_PROMPT, entry.session.target),
				tools,
				stopWhen: stepCountIs(MAX_STEPS),
			});
			const result = await agent.stream({
				messages: entry.messages,
				abortSignal: abortController.signal,
			});

			// Each text block becomes its own transcript message.
			const blockText = new Map<string, string>();
			for await (const part of result.fullStream) {
				switch (part.type) {
					case "text-delta": {
						const delta = part.text ?? "";
						blockText.set(part.id, (blockText.get(part.id) ?? "") + delta);
						// Transient delta — fanned out but NOT persisted to history.
						this.emitTransient({
							type: "assistant-message",
							sessionId,
							turnId,
							at: Date.now(),
							content: delta,
							done: false,
						});
						break;
					}
					case "text-end": {
						const content = blockText.get(part.id) ?? "";
						blockText.delete(part.id);
						// Models pad around tool steps with whitespace-only blocks.
						if (!content.trim()) {
							break;
						}
						this.emit({
							type: "assistant-message",
							sessionId,
							turnId,
							at: Date.now(),
							content,
							done: true,
						});
						break;
					}
					case "error": {
						throw part.error ?? new Error("agent stream error");
					}
					case "abort": {
						this.emit({
							type: "aborted",
							sessionId,
							turnId,
							at: Date.now(),
						});
						this.setStatus(entry, "idle");
						return;
					}
				}
			}

			// Persist the turn's model messages so the next turn keeps context.
			const { messages: responseMessages } = await result.response;
			entry.messages.push(...responseMessages);

			this.emit({
				type: "turn-completed",
				sessionId,
				turnId,
				at: Date.now(),
			});
			this.setStatus(entry, "idle");
		} catch (error) {
			if (abortController.signal.aborted) {
				this.emit({
					type: "aborted",
					sessionId,
					turnId,
					at: Date.now(),
				});
				this.setStatus(entry, "idle");
				return;
			}
			const reason = error instanceof Error ? error.message : String(error);
			this.logger.error("turn failed", error);
			this.emit({
				type: "error",
				sessionId,
				turnId,
				at: Date.now(),
				message: reason,
			});
			this.setStatus(entry, "error");
		} finally {
			entry.abortController = undefined;
		}
	}

	cancel = async (sessionId: string): Promise<void> => {
		await this.ensureHydrated();
		const entry = this.sessions.get(sessionId);
		if (!entry) return;
		entry.abortController?.abort();
		// The stream loop emits `aborted` + flips status when it observes the abort;
		// if no turn was in flight this is a no-op (idempotent).
	};

	getSession = async (sessionId: string): Promise<AgentSession | undefined> => {
		await this.ensureHydrated();
		return this.sessions.get(sessionId)?.session;
	};

	listSessions = async (): Promise<AgentSession[]> => {
		await this.ensureHydrated();
		return [
			...this.sessions.values(),
		].map((entry) => entry.session);
	};

	getHistory = async (sessionId: string): Promise<AgentProgressEvent[]> => {
		await this.ensureHydrated();
		return [
			...(this.sessions.get(sessionId)?.history ?? []),
		];
	};

	subscribe = (listener: AgentEventListener): AgentUnsubscribe => {
		this.listeners.add(listener);
		return () => {
			this.listeners.delete(listener);
		};
	};

	/** Flip a session's status, emit `session-updated`, bump `updatedAt`. */
	private setStatus(entry: SessionEntry, status: AgentSession["status"]): void {
		entry.session = {
			...entry.session,
			status,
			updatedAt: Date.now(),
		};
		this.emit({
			type: "session-updated",
			sessionId: entry.session.sessionId,
			at: entry.session.updatedAt,
			session: entry.session,
		});
	}

	/**
	 * Fan a durable event out to listeners, append it to that session's
	 * replayable history, and schedule persistence when a store is bound.
	 */
	private emit(event: AgentProgressEvent): void {
		if (DURABLE_EVENT_TYPES.has(event.type)) {
			const entry = this.sessions.get(event.sessionId);
			if (entry) {
				entry.history.push(event);
				void this.persistEntry(entry);
			}
		}
		this.fanOut(event);
	}

	/** Fan a transient event (assistant delta) out without persisting it. */
	private emitTransient(event: AgentProgressEvent): void {
		this.fanOut(event);
	}

	private fanOut(event: AgentProgressEvent): void {
		for (const listener of this.listeners) {
			try {
				listener(event);
			} catch (error) {
				this.logger.error("agent event listener threw", error);
			}
		}
	}
}

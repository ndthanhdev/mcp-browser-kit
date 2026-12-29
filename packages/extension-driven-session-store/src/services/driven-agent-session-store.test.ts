import "reflect-metadata";
import {
	type AgentSessionStoreOutputPort,
	BrowserAgentUseCase,
	type ExtensionToolCallInputPort,
	type LlmProviderOutputPort,
	type LoggerFactoryOutputPort,
	type PersistedAgentSession,
} from "@mcp-browser-kit/core-extension";
import { describe, expect, it, vi } from "vitest";
import {
	AGENT_SESSIONS_STORE_NAME,
	createIndexedDbAgentSessionStore,
} from "./driven-agent-session-store";

/** Minimal in-memory IDBFactory double for testing the IndexedDB adapter in Node. */
const createFakeIndexedDb = () => {
	const stores = new Map<string, Map<string, unknown>>();

	const makeRequest = <T>(getValue: () => T): IDBRequest<T> => {
		const request = {} as IDBRequest<T>;
		queueMicrotask(() => {
			Object.defineProperty(request, "result", {
				value: getValue(),
				configurable: true,
			});
			request.onsuccess?.(new Event("success"));
		});
		return request;
	};

	const db = {
		objectStoreNames: {
			contains: (name: string) => stores.has(name),
		},
		createObjectStore: (name: string) => {
			stores.set(name, new Map());
			return {} as IDBObjectStore;
		},
		transaction: (storeName: string) => {
			const map = stores.get(storeName);
			if (!map) {
				throw new Error(`Unknown store: ${storeName}`);
			}
			const tx = {} as IDBTransaction;
			const scheduleComplete = () => {
				queueMicrotask(() => {
					tx.oncomplete?.(new Event("complete"));
				});
			};
			tx.objectStore = () =>
				({
					getAll: () => makeRequest(() => Array.from(map.values())),
					put: (value: PersistedAgentSession) => {
						map.set(value.session.sessionId, structuredClone(value));
						scheduleComplete();
						return makeRequest(() => value.session.sessionId);
					},
					delete: (key: string) => {
						map.delete(key);
						scheduleComplete();
						return makeRequest(() => undefined);
					},
				}) as unknown as IDBObjectStore;
			return tx;
		},
	} as unknown as IDBDatabase;

	const idb = {
		open: () => {
			const request = {
				result: db,
			} as unknown as IDBOpenDBRequest;
			queueMicrotask(() => {
				if (!stores.has(AGENT_SESSIONS_STORE_NAME)) {
					request.onupgradeneeded?.(
						new Event("upgradeneeded") as IDBVersionChangeEvent,
					);
				}
				request.onsuccess?.(new Event("success"));
			});
			return request;
		},
	} as unknown as IDBFactory;

	return {
		idb,
		stores,
	};
};

const makePersistedSession = (
	sessionId: string,
	overrides: Partial<PersistedAgentSession["session"]> = {},
): PersistedAgentSession => ({
	session: {
		sessionId,
		status: "idle",
		title: "Test chat",
		createdAt: 1000,
		updatedAt: 2000,
		...overrides,
	},
	messages: [
		{
			role: "user",
			content: "Hello",
		},
	],
	history: [
		{
			type: "user-message",
			sessionId,
			turnId: `${sessionId}:1`,
			at: 1500,
			content: "Hello",
		},
	],
});

const silentLoggerFactory: LoggerFactoryOutputPort = {
	create: () => ({
		verbose: () => {},
		info: () => {},
		warn: () => {},
		error: () => {},
	}),
};

describe("createIndexedDbAgentSessionStore", () => {
	it("saves, loads, updates, and deletes sessions", async () => {
		const { idb } = createFakeIndexedDb();
		const store = createIndexedDbAgentSessionStore(idb);

		expect(await store.loadAll()).toEqual([]);

		const first = makePersistedSession("s-1");
		await store.save(first);
		expect(await store.loadAll()).toEqual([
			first,
		]);

		const updated = makePersistedSession("s-1", {
			title: "Updated title",
		});
		await store.save(updated);
		expect(await store.loadAll()).toEqual([
			updated,
		]);

		await store.delete("s-1");
		expect(await store.loadAll()).toEqual([]);
	});

	it("returns empty safely when indexedDB is unavailable", async () => {
		const store = createIndexedDbAgentSessionStore(undefined);
		expect(await store.loadAll()).toEqual([]);
		await expect(
			store.save(makePersistedSession("s-1")),
		).resolves.toBeUndefined();
		await expect(store.delete("s-1")).resolves.toBeUndefined();
	});
});

describe("BrowserAgentUseCase persistence", () => {
	const makeInMemoryStore = (): AgentSessionStoreOutputPort & {
		items: Map<string, PersistedAgentSession>;
	} => {
		const items = new Map<string, PersistedAgentSession>();
		return {
			items,
			loadAll: async () =>
				Array.from(items.values()).map((entry) => structuredClone(entry)),
			save: async (entry) => {
				items.set(entry.session.sessionId, structuredClone(entry));
			},
			delete: async (sessionId) => {
				items.delete(sessionId);
			},
		};
	};

	const fakeToolCall = {
		getExtensionContext: vi.fn(async () => ({
			availableTools: [],
			extensionInfo: {
				manifestVersion: 3,
			},
		})),
	} as unknown as ExtensionToolCallInputPort;

	const failingLlmProvider = {
		listProviders: async () => [],
		getModel: async () => {
			throw new Error("no model configured");
		},
	} as unknown as LlmProviderOutputPort;

	it("persists sessions across fresh BrowserAgentUseCase instances and deletes on endSession", async () => {
		const store = makeInMemoryStore();
		const first = new BrowserAgentUseCase(
			fakeToolCall,
			failingLlmProvider,
			silentLoggerFactory,
			store,
		);

		const created = await first.createSession({
			title: "Saved chat",
		});
		expect(store.items.has(created.sessionId)).toBe(true);

		const restarted = new BrowserAgentUseCase(
			fakeToolCall,
			failingLlmProvider,
			silentLoggerFactory,
			store,
		);
		const listed = await restarted.listSessions();
		expect(listed).toHaveLength(1);
		expect(listed[0]?.sessionId).toBe(created.sessionId);
		expect(listed[0]?.title).toBe("Saved chat");

		await restarted.endSession(created.sessionId);
		expect(store.items.has(created.sessionId)).toBe(false);
		expect(await restarted.listSessions()).toEqual([]);
	});

	it("recovers persisted running sessions to idle on hydration", async () => {
		const store = makeInMemoryStore();
		await store.save(
			makePersistedSession("interrupted", {
				status: "running",
			}),
		);

		const agent = new BrowserAgentUseCase(
			fakeToolCall,
			failingLlmProvider,
			silentLoggerFactory,
			store,
		);

		const session = await agent.getSession("interrupted");
		expect(session?.status).toBe("idle");
		expect(store.items.get("interrupted")?.session.status).toBe("idle");
	});

	it("auto-titles untitled sessions from the first user message", async () => {
		const store = makeInMemoryStore();
		const agent = new BrowserAgentUseCase(
			fakeToolCall,
			failingLlmProvider,
			silentLoggerFactory,
			store,
		);

		const created = await agent.createSession();
		expect(created.title).toBeUndefined();

		await agent.sendMessage({
			sessionId: created.sessionId,
			message: {
				content: "  Compare   laptop prices on Example Shop  ",
			},
		});

		const updated = await agent.getSession(created.sessionId);
		expect(updated?.title).toBe("Compare laptop prices on Example Shop");
	});
});

import {
	AgentSessionStoreOutputPort,
	type PersistedAgentSession,
} from "@mcp-browser-kit/core-extension";
import { type Container, injectable, type ServiceIdentifier } from "inversify";

export const AGENT_HISTORY_DB_NAME = "mbk-agent-history";
export const AGENT_HISTORY_DB_VERSION = 1;
export const AGENT_SESSIONS_STORE_NAME = "sessions";

const requestToPromise = <T>(request: IDBRequest<T>): Promise<T> =>
	new Promise((resolve, reject) => {
		request.onsuccess = () => resolve(request.result);
		request.onerror = () =>
			reject(request.error ?? new Error("IndexedDB request failed"));
	});

const transactionToPromise = (transaction: IDBTransaction): Promise<void> =>
	new Promise((resolve, reject) => {
		transaction.oncomplete = () => resolve();
		transaction.onerror = () =>
			reject(transaction.error ?? new Error("IndexedDB transaction failed"));
		transaction.onabort = () =>
			reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
	});

const openDatabase = (idb: IDBFactory): Promise<IDBDatabase> =>
	new Promise((resolve, reject) => {
		const request = idb.open(AGENT_HISTORY_DB_NAME, AGENT_HISTORY_DB_VERSION);
		request.onupgradeneeded = () => {
			const db = request.result;
			if (!db.objectStoreNames.contains(AGENT_SESSIONS_STORE_NAME)) {
				db.createObjectStore(AGENT_SESSIONS_STORE_NAME, {
					keyPath: "session.sessionId",
				});
			}
		};
		request.onsuccess = () => resolve(request.result);
		request.onerror = () =>
			reject(request.error ?? new Error("Failed to open IndexedDB"));
	});

const isValidPersistedSession = (
	value: unknown,
): value is PersistedAgentSession => {
	if (!value || typeof value !== "object") {
		return false;
	}
	const record = value as Partial<PersistedAgentSession>;
	return Boolean(
		record.session &&
			typeof record.session.sessionId === "string" &&
			Array.isArray(record.messages) &&
			Array.isArray(record.history),
	);
};

/**
 * Pure IndexedDB-backed {@link AgentSessionStoreOutputPort} factory. Accepts
 * an explicit `IDBFactory` so unit tests can run in Node without a browser.
 */
export const createIndexedDbAgentSessionStore = (
	idb: IDBFactory | undefined,
): AgentSessionStoreOutputPort => {
	let dbPromise: Promise<IDBDatabase> | undefined;

	const getDb = (): Promise<IDBDatabase> | undefined => {
		if (!idb) {
			return undefined;
		}
		if (!dbPromise) {
			dbPromise = openDatabase(idb).catch((error) => {
				dbPromise = undefined;
				throw error;
			});
		}
		return dbPromise;
	};

	return {
		loadAll: async () => {
			const db = await getDb();
			if (!db) {
				return [];
			}
			const tx = db.transaction(AGENT_SESSIONS_STORE_NAME, "readonly");
			const store = tx.objectStore(AGENT_SESSIONS_STORE_NAME);
			const rows = await requestToPromise(store.getAll());
			return rows.filter(isValidPersistedSession);
		},

		save: async (entry) => {
			const db = await getDb();
			if (!db) {
				return;
			}
			const tx = db.transaction(AGENT_SESSIONS_STORE_NAME, "readwrite");
			tx.objectStore(AGENT_SESSIONS_STORE_NAME).put(entry);
			await transactionToPromise(tx);
		},

		delete: async (sessionId) => {
			const db = await getDb();
			if (!db) {
				return;
			}
			const tx = db.transaction(AGENT_SESSIONS_STORE_NAME, "readwrite");
			tx.objectStore(AGENT_SESSIONS_STORE_NAME).delete(sessionId);
			await transactionToPromise(tx);
		},
	};
};

/**
 * Driven adapter persisting browser-agent sessions and histories in IndexedDB
 * (`mbk-agent-history`), surviving MV3 service worker and MV2 background restarts.
 */
@injectable()
export class DrivenAgentSessionStore implements AgentSessionStoreOutputPort {
	private readonly store: AgentSessionStoreOutputPort;

	constructor() {
		this.store = createIndexedDbAgentSessionStore(globalThis.indexedDB);
	}

	static setupContainer(
		container: Container,
		serviceIdentifier: ServiceIdentifier<AgentSessionStoreOutputPort> = AgentSessionStoreOutputPort,
	): void {
		container
			.bind<AgentSessionStoreOutputPort>(serviceIdentifier)
			.to(DrivenAgentSessionStore);
	}

	loadAll = (): Promise<PersistedAgentSession[]> => this.store.loadAll();

	save = (entry: PersistedAgentSession): Promise<void> =>
		this.store.save(entry);

	delete = (sessionId: string): Promise<void> => this.store.delete(sessionId);
}

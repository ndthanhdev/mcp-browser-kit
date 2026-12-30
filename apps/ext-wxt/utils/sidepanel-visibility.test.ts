import { describe, expect, it, vi } from "vitest";
import {
	type ChromiumSidePanelApi,
	CLOSE_SIDEPANEL_MESSAGE_TYPE,
	closeSidepanelInWindow,
	DEFAULT_SIDEPANEL_PATH,
	type FirefoxSidebarActionApi,
	isCloseSidepanelMessage,
	isOwnExtensionPage,
	registerSidepanelVisibility,
	type SidepanelTabLike,
	type SidepanelTarget,
	type SidepanelVisibilityBrowser,
	syncTabSidepanel,
} from "./sidepanel-visibility";

const EXT_ORIGIN = "chrome-extension://abcdef123456/";
const MOZ_ORIGIN = "moz-extension://1111-2222/";

const createEvent = <TArgs extends unknown[]>() => {
	const listeners: Array<(...args: TArgs) => void> = [];
	return {
		addListener: vi.fn((cb: (...args: TArgs) => void) => {
			listeners.push(cb);
		}),
		emit: (...args: TArgs) => {
			for (const listener of listeners) {
				listener(...args);
			}
		},
	};
};

const createMockBrowser = ({
	extensionBaseUrl = EXT_ORIGIN,
	tabs = [],
	sidePanel,
	sidebarAction,
	useBrowserAction = false,
	sendMessage,
}: {
	extensionBaseUrl?: string;
	tabs?: SidepanelTabLike[];
	sidePanel?: ChromiumSidePanelApi;
	sidebarAction?: FirefoxSidebarActionApi;
	useBrowserAction?: boolean;
	sendMessage?: SidepanelVisibilityBrowser["runtime"]["sendMessage"];
}) => {
	const tabMap = new Map<number, SidepanelTabLike>();
	for (const tab of tabs) {
		if (tab.id !== undefined) {
			tabMap.set(tab.id, tab);
		}
	}

	const onCreated =
		createEvent<
			[
				SidepanelTabLike,
			]
		>();
	const onUpdated =
		createEvent<
			[
				number,
				{
					url?: string;
					status?: string;
				},
				SidepanelTabLike,
			]
		>();
	const onActivated =
		createEvent<
			[
				{
					tabId: number;
				},
			]
		>();
	const onRemoved =
		createEvent<
			[
				number,
			]
		>();
	const onClicked =
		createEvent<
			[
				SidepanelTabLike | undefined,
			]
		>();

	const api: SidepanelVisibilityBrowser = {
		runtime: {
			// biome-ignore lint/style/useNamingConvention: WebExtension runtime.getURL API
			getURL: vi.fn(() => extensionBaseUrl),
			...(sendMessage
				? {
						sendMessage,
					}
				: {}),
		},
		tabs: {
			query: vi.fn(async () => Array.from(tabMap.values())),
			get: vi.fn(async (tabId: number) => {
				const found = tabMap.get(tabId);
				if (!found) {
					throw new Error(`No tab with id: ${tabId}`);
				}
				return found;
			}),
			onCreated,
			onUpdated,
			onActivated,
			onRemoved,
		},
		...(sidePanel
			? {
					sidePanel,
				}
			: {}),
		...(sidebarAction
			? {
					sidebarAction,
				}
			: {}),
		...(useBrowserAction
			? {
					browserAction: {
						onClicked,
					},
				}
			: {
					action: {
						onClicked,
					},
				}),
	};

	return {
		api,
		tabMap,
		events: {
			onCreated,
			onUpdated,
			onActivated,
			onRemoved,
			onClicked,
		},
	};
};

const flushMicrotasks = async () => {
	await Promise.resolve();
	await Promise.resolve();
};

describe("isOwnExtensionPage", () => {
	it("matches this extension's own pages with paths, queries, and hashes", () => {
		expect(isOwnExtensionPage(`${EXT_ORIGIN}dashboard.html`, EXT_ORIGIN)).toBe(
			true,
		);
		expect(
			isOwnExtensionPage(
				`${EXT_ORIGIN}dashboard.html#/chats/session-1?foo=bar`,
				EXT_ORIGIN,
			),
		).toBe(true);
		expect(isOwnExtensionPage(`${EXT_ORIGIN}options.html`, EXT_ORIGIN)).toBe(
			true,
		);
		expect(
			isOwnExtensionPage(`${MOZ_ORIGIN}dashboard.html#/settings`, MOZ_ORIGIN),
		).toBe(true);
	});

	it("handles an extension base URL without a trailing slash", () => {
		expect(
			isOwnExtensionPage(
				"chrome-extension://abcdef123456/dashboard.html",
				"chrome-extension://abcdef123456",
			),
		).toBe(true);
		expect(
			isOwnExtensionPage(
				"chrome-extension://abcdef1234567/dashboard.html",
				"chrome-extension://abcdef123456",
			),
		).toBe(false);
	});

	it("returns false for other extensions, normal web pages, and missing URLs", () => {
		expect(
			isOwnExtensionPage(
				"chrome-extension://otherextension/dashboard.html",
				EXT_ORIGIN,
			),
		).toBe(false);
		expect(
			isOwnExtensionPage(
				"moz-extension://9999-8888/dashboard.html",
				MOZ_ORIGIN,
			),
		).toBe(false);
		expect(isOwnExtensionPage("https://example.com/", EXT_ORIGIN)).toBe(false);
		expect(isOwnExtensionPage("chrome://extensions/", EXT_ORIGIN)).toBe(false);
		expect(isOwnExtensionPage(undefined, EXT_ORIGIN)).toBe(false);
		expect(isOwnExtensionPage("", EXT_ORIGIN)).toBe(false);
	});
});

describe("isCloseSidepanelMessage & closeSidepanelInWindow", () => {
	it("validates mbk.sidepanel.close messages", () => {
		expect(
			isCloseSidepanelMessage({
				type: CLOSE_SIDEPANEL_MESSAGE_TYPE,
				windowId: 5,
			}),
		).toBe(true);
		expect(
			isCloseSidepanelMessage({
				type: CLOSE_SIDEPANEL_MESSAGE_TYPE,
			}),
		).toBe(true);
		expect(
			isCloseSidepanelMessage({
				type: CLOSE_SIDEPANEL_MESSAGE_TYPE,
				windowId: "bad",
			}),
		).toBe(false);
		expect(isCloseSidepanelMessage(null)).toBe(false);
	});

	it("uses sidePanel.close when available and falls back to sendMessage on older Chromium", async () => {
		const close = vi.fn(async () => {});
		const sendMessage = vi.fn(async () => {});

		await closeSidepanelInWindow(
			{
				runtime: {
					sendMessage,
				},
				sidePanel: {
					close,
				},
			},
			10,
		);
		expect(close).toHaveBeenCalledWith({
			windowId: 10,
		});
		expect(sendMessage).not.toHaveBeenCalled();

		await closeSidepanelInWindow(
			{
				runtime: {
					sendMessage,
				},
				sidePanel: {},
			},
			11,
		);
		expect(sendMessage).toHaveBeenCalledWith({
			type: CLOSE_SIDEPANEL_MESSAGE_TYPE,
			windowId: 11,
		});
	});
});

describe("syncTabSidepanel", () => {
	it("disables the sidepanel and closes the window when an active tab is an own extension page", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
			getOptions: vi.fn(async () => ({
				path: DEFAULT_SIDEPANEL_PATH,
				enabled: true,
			})),
		};
		const disabledTabIds = new Set<number>();
		const onCloseWindow = vi.fn(async () => {});

		await syncTabSidepanel({
			sidePanel,
			tabId: 10,
			url: `${EXT_ORIGIN}dashboard.html#/chats`,
			extensionBaseUrl: EXT_ORIGIN,
			disabledTabIds,
			active: true,
			windowId: 3,
			onCloseWindow,
		});

		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 10,
			enabled: false,
		});
		expect(onCloseWindow).toHaveBeenCalledWith(3);
		expect(disabledTabIds.has(10)).toBe(true);
	});

	it("disables the tab without closing the window when an inactive tab loads an own extension page", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
		};
		const onCloseWindow = vi.fn(async () => {});

		await syncTabSidepanel({
			sidePanel,
			tabId: 10,
			url: `${EXT_ORIGIN}dashboard.html`,
			extensionBaseUrl: EXT_ORIGIN,
			active: false,
			windowId: 3,
			onCloseWindow,
		});

		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 10,
			enabled: false,
		});
		expect(onCloseWindow).not.toHaveBeenCalled();
	});

	it("does not attach a tab override to normal tabs that were never disabled", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
			getOptions: vi.fn(async () => ({
				path: DEFAULT_SIDEPANEL_PATH,
				enabled: true,
			})),
		};

		await syncTabSidepanel({
			sidePanel,
			tabId: 11,
			url: "https://example.com",
			extensionBaseUrl: EXT_ORIGIN,
			disabledTabIds: new Set<number>(),
		});

		expect(sidePanel.setOptions).not.toHaveBeenCalled();
	});

	it("re-enables a tab that navigates away from an own extension page", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
			getOptions: vi.fn(async () => ({
				enabled: false,
			})),
		};
		const disabledTabIds = new Set<number>([
			12,
		]);

		await syncTabSidepanel({
			sidePanel,
			tabId: 12,
			url: "https://example.com/docs",
			extensionBaseUrl: EXT_ORIGIN,
			disabledTabIds,
		});

		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 12,
			path: DEFAULT_SIDEPANEL_PATH,
			enabled: true,
		});
		expect(disabledTabIds.has(12)).toBe(false);
	});

	it("recovers disabled state via getOptions after an MV3 service worker restart", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
			getOptions: vi.fn(async () => ({
				enabled: false,
			})),
		};

		// Empty in-memory set simulates a freshly restarted MV3 service worker.
		await syncTabSidepanel({
			sidePanel,
			tabId: 13,
			url: "https://example.com",
			extensionBaseUrl: EXT_ORIGIN,
			disabledTabIds: new Set<number>(),
		});

		expect(sidePanel.getOptions).toHaveBeenCalledWith({
			tabId: 13,
		});
		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 13,
			path: DEFAULT_SIDEPANEL_PATH,
			enabled: true,
		});
	});

	it("is a no-op when url is missing", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {}),
			getOptions: vi.fn(async () => ({
				enabled: false,
			})),
		};

		await syncTabSidepanel({
			sidePanel,
			tabId: 14,
			url: undefined,
			extensionBaseUrl: EXT_ORIGIN,
			disabledTabIds: new Set<number>([
				14,
			]),
		});

		expect(sidePanel.setOptions).not.toHaveBeenCalled();
		expect(sidePanel.getOptions).not.toHaveBeenCalled();
	});
});

describe("registerSidepanelVisibility (Chromium)", () => {
	it("closes open global sidepanel on active own extension tabs and guards toolbar clicks", async () => {
		const tabEnabledState = new Map<number, boolean>();
		const onOpened =
			createEvent<
				[
					SidepanelTarget,
				]
			>();
		const onClosed =
			createEvent<
				[
					SidepanelTarget,
				]
			>();
		const getOptions = vi.fn(async ({ tabId }: { tabId?: number }) => ({
			path: DEFAULT_SIDEPANEL_PATH,
			enabled:
				tabId !== undefined ? (tabEnabledState.get(tabId) ?? true) : true,
		}));
		const open = vi.fn(async () => {});
		const close = vi.fn(async () => {});
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async (options) => {
				if (options.tabId !== undefined && options.enabled !== undefined) {
					tabEnabledState.set(options.tabId, options.enabled);
				}
			}),
			getOptions,
			open,
			close,
			onOpened,
			onClosed,
		};

		const { api, tabMap, events } = createMockBrowser({
			sidePanel,
			tabs: [
				{
					id: 1,
					windowId: 100,
					active: true,
					url: "https://example.com",
				},
				{
					id: 2,
					windowId: 100,
					active: false,
					url: `${EXT_ORIGIN}dashboard.html`,
				},
				{
					id: 3,
					windowId: 100,
					active: false,
					url: "chrome-extension://different-ext/index.html",
				},
			],
		});

		registerSidepanelVisibility(api);
		await flushMicrotasks();

		// Takes over action clicks so clicking on extension pages cannot open the global panel.
		expect(sidePanel.setPanelBehavior).toHaveBeenCalledWith({
			openPanelOnActionClick: false,
		});
		// Startup reconciliation disables inactive tab 2 without closing window 100.
		expect(sidePanel.setOptions).toHaveBeenCalledTimes(1);
		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 2,
			enabled: false,
		});
		expect(close).not.toHaveBeenCalled();

		// Clicking toolbar icon on normal tab opens the panel; clicking again after onOpened closes it.
		events.onClicked.emit({
			id: 1,
			windowId: 100,
			url: "https://example.com",
		});
		expect(open).toHaveBeenCalledWith({
			windowId: 100,
		});
		onOpened.emit({
			windowId: 100,
		});

		events.onClicked.emit({
			id: 1,
			windowId: 100,
			url: "https://example.com",
		});
		expect(close).toHaveBeenCalledWith({
			windowId: 100,
		});
		onClosed.emit({
			windowId: 100,
		});

		// Clicking toolbar icon on own extension page never opens; closes instead.
		open.mockClear();
		close.mockClear();
		events.onClicked.emit({
			id: 2,
			windowId: 100,
			url: `${EXT_ORIGIN}dashboard.html`,
		});
		expect(open).not.toHaveBeenCalled();
		expect(close).toHaveBeenCalledWith({
			windowId: 100,
		});

		// Creating a new active tab with pendingUrl pointing to dashboard disables and closes window.
		close.mockClear();
		events.onCreated.emit({
			id: 4,
			windowId: 100,
			active: true,
			pendingUrl: `${EXT_ORIGIN}dashboard.html#/settings`,
		});
		await flushMicrotasks();
		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 4,
			enabled: false,
		});
		expect(close).toHaveBeenCalledWith({
			windowId: 100,
		});

		// Navigating tab 2 away from dashboard re-enables it.
		events.onUpdated.emit(
			2,
			{
				url: "https://developer.chrome.com/",
			},
			{
				id: 2,
				windowId: 100,
				active: true,
				url: "https://developer.chrome.com/",
			},
		);
		await flushMicrotasks();
		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 2,
			path: DEFAULT_SIDEPANEL_PATH,
			enabled: true,
		});

		// Activating a tab on an own extension page disables it and closes the window's sidepanel.
		close.mockClear();
		tabMap.set(5, {
			id: 5,
			windowId: 100,
			url: `${EXT_ORIGIN}dashboard.html`,
		});
		events.onActivated.emit({
			tabId: 5,
		});
		await flushMicrotasks();
		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 5,
			enabled: false,
		});
		expect(close).toHaveBeenCalledWith({
			windowId: 100,
		});

		// Irrelevant onUpdated events (no url/status) do not trigger getOptions/setOptions.
		vi.mocked(sidePanel.setOptions).mockClear();
		getOptions.mockClear();
		events.onUpdated.emit(
			1,
			{},
			{
				id: 1,
				windowId: 100,
				url: "https://example.com",
			},
		);
		await flushMicrotasks();
		expect(sidePanel.setOptions).not.toHaveBeenCalled();
		expect(getOptions).not.toHaveBeenCalled();
	});

	it("swallows transient errors when a tab closes mid-flight", async () => {
		const sidePanel: ChromiumSidePanelApi = {
			setPanelBehavior: vi.fn(async () => {}),
			setOptions: vi.fn(async () => {
				throw new Error("No tab with id: 99");
			}),
			getOptions: vi.fn(async () => {
				throw new Error("No tab with id: 99");
			}),
		};

		const { api, events } = createMockBrowser({
			sidePanel,
		});

		registerSidepanelVisibility(api);
		events.onCreated.emit({
			id: 99,
			url: `${EXT_ORIGIN}dashboard.html`,
		});
		events.onActivated.emit({
			tabId: 99,
		});
		await flushMicrotasks();

		expect(sidePanel.setOptions).toHaveBeenCalledWith({
			tabId: 99,
			enabled: false,
		});
	});
});

describe("registerSidepanelVisibility (Firefox)", () => {
	it("toggles sidebar on regular tabs and closes without toggling on own extension pages", async () => {
		const sidebarAction: FirefoxSidebarActionApi = {
			toggle: vi.fn(async () => {}),
			close: vi.fn(async () => {}),
		};

		const { api, events } = createMockBrowser({
			extensionBaseUrl: MOZ_ORIGIN,
			sidebarAction,
			useBrowserAction: true,
		});

		registerSidepanelVisibility(api);

		// Normal web tab -> toggle
		events.onClicked.emit({
			id: 1,
			url: "https://example.com",
		});
		expect(sidebarAction.toggle).toHaveBeenCalledTimes(1);
		expect(sidebarAction.close).not.toHaveBeenCalled();

		// Other extension's page -> toggle
		events.onClicked.emit({
			id: 2,
			url: "moz-extension://other-addon/page.html",
		});
		expect(sidebarAction.toggle).toHaveBeenCalledTimes(2);
		expect(sidebarAction.close).not.toHaveBeenCalled();

		// Own extension page -> close, never toggle
		events.onClicked.emit({
			id: 3,
			url: `${MOZ_ORIGIN}dashboard.html#/chats`,
		});
		expect(sidebarAction.toggle).toHaveBeenCalledTimes(2);
		expect(sidebarAction.close).toHaveBeenCalledTimes(1);
	});
});

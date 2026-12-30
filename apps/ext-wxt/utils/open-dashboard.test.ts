import { describe, expect, it, vi } from "vitest";
import {
	type DashboardBrowserApi,
	isOpenDashboardMessage,
	OPEN_DASHBOARD_MESSAGE_TYPE,
	openDashboard,
	openDashboardTab,
} from "./open-dashboard";

const DASHBOARD_URL = "chrome-extension://abcdef123456/dashboard.html";

const createMockDashboardApi = ({
	existingTabs = [],
	createdTabId = 42,
	createdWindowId = 9,
	hasSidePanel = true,
	hasSidebarAction = false,
	sendMessage,
}: {
	existingTabs?: Array<{
		id?: number;
		windowId?: number;
	}>;
	createdTabId?: number;
	createdWindowId?: number;
	hasSidePanel?: boolean;
	hasSidebarAction?: boolean;
	sendMessage?: DashboardBrowserApi["runtime"]["sendMessage"];
} = {}) => {
	const callOrder: string[] = [];

	const api: DashboardBrowserApi = {
		runtime: {
			// biome-ignore lint/style/useNamingConvention: WebExtension runtime.getURL API
			getURL: vi.fn(() => DASHBOARD_URL),
			...(sendMessage
				? {
						sendMessage,
					}
				: {
						sendMessage: vi.fn(async () => {
							callOrder.push("sendMessage");
							return {
								ok: true,
							};
						}),
					}),
		},
		tabs: {
			query: vi.fn(async () => existingTabs),
			update: vi.fn(async () => {
				callOrder.push("tabs.update");
			}),
			create: vi.fn(async () => {
				callOrder.push("tabs.create");
				return {
					id: createdTabId,
					windowId: createdWindowId,
				};
			}),
		},
		windows: {
			update: vi.fn(async () => {
				callOrder.push("windows.update");
			}),
		},
		...(hasSidePanel
			? {
					sidePanel: {
						setOptions: vi.fn(async () => {
							callOrder.push("sidePanel.setOptions");
						}),
						close: vi.fn(async () => {
							callOrder.push("sidePanel.close");
						}),
					},
				}
			: {}),
		...(hasSidebarAction
			? {
					sidebarAction: {
						close: vi.fn(async () => {
							callOrder.push("sidebarAction.close");
						}),
					},
				}
			: {}),
	};

	return {
		api,
		callOrder,
	};
};

describe("isOpenDashboardMessage", () => {
	it("validates mbk.dashboard.open messages", () => {
		expect(
			isOpenDashboardMessage({
				type: OPEN_DASHBOARD_MESSAGE_TYPE,
			}),
		).toBe(true);
		expect(
			isOpenDashboardMessage({
				type: OPEN_DASHBOARD_MESSAGE_TYPE,
				hash: "#/settings/provider",
			}),
		).toBe(true);
		expect(
			isOpenDashboardMessage({
				type: OPEN_DASHBOARD_MESSAGE_TYPE,
				hash: 123,
			}),
		).toBe(false);
		expect(
			isOpenDashboardMessage({
				type: "other",
			}),
		).toBe(false);
		expect(isOpenDashboardMessage(null)).toBe(false);
	});
});

describe("openDashboardTab", () => {
	it("disables and closes Chromium sidepanel before activating an existing Dashboard tab", async () => {
		const { api, callOrder } = createMockDashboardApi({
			existingTabs: [
				{
					id: 7,
					windowId: 3,
				},
			],
		});

		await openDashboardTab("#/chats", api);

		expect(api.sidePanel?.setOptions).toHaveBeenCalledWith({
			tabId: 7,
			enabled: false,
		});
		expect(api.sidePanel?.close).toHaveBeenCalledWith({
			windowId: 3,
		});
		expect(api.tabs.update).toHaveBeenCalledWith(7, {
			active: true,
			url: `${DASHBOARD_URL}#/chats`,
		});
		expect(api.windows.update).toHaveBeenCalledWith(3, {
			focused: true,
		});
		expect(callOrder).toEqual([
			"sidePanel.setOptions",
			"sidePanel.close",
			"tabs.update",
			"windows.update",
		]);
	});

	it("creates a new Dashboard tab, disables its sidepanel, and closes the window sidepanel", async () => {
		const { api } = createMockDashboardApi({
			existingTabs: [],
			createdTabId: 88,
			createdWindowId: 12,
		});

		await openDashboardTab("", api);

		expect(api.tabs.create).toHaveBeenCalledWith({
			url: DASHBOARD_URL,
		});
		expect(api.sidePanel?.setOptions).toHaveBeenCalledWith({
			tabId: 88,
			enabled: false,
		});
		expect(api.sidePanel?.close).toHaveBeenCalledWith({
			windowId: 12,
		});
	});
});

describe("openDashboard", () => {
	it("enqueues the background message and synchronously closes Firefox sidebar before awaiting", async () => {
		const syncCalls: string[] = [];
		let resolveSend!: () => void;
		const pendingSend = new Promise<void>((resolve) => {
			resolveSend = resolve;
		});

		const { api } = createMockDashboardApi({
			hasSidePanel: false,
			hasSidebarAction: true,
			sendMessage: vi.fn(() => {
				syncCalls.push("sendMessage");
				return pendingSend;
			}),
		});
		api.sidebarAction = {
			close: vi.fn(async () => {
				syncCalls.push("sidebarAction.close");
			}),
		};

		const promise = openDashboard("#/more", api);
		// Both calls must happen synchronously in the same click turn (before sendMessage resolves).
		expect(syncCalls).toEqual([
			"sendMessage",
			"sidebarAction.close",
		]);

		resolveSend();
		await promise;

		expect(api.runtime.sendMessage).toHaveBeenCalledWith({
			type: OPEN_DASHBOARD_MESSAGE_TYPE,
			hash: "#/more",
		});
		expect(api.tabs.create).not.toHaveBeenCalled();
	});

	it("falls back to openDashboardTab on Chromium when sendMessage rejects", async () => {
		const { api } = createMockDashboardApi({
			hasSidePanel: true,
			hasSidebarAction: false,
			sendMessage: vi.fn(async () => {
				throw new Error("Receiving end does not exist");
			}),
		});

		await openDashboard("", api);

		expect(api.tabs.create).toHaveBeenCalledWith({
			url: DASHBOARD_URL,
		});
	});
});

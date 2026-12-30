import {
	type ChromiumSidePanelApi,
	type CloseSidepanelMessage,
	closeSidepanelInWindow,
	type FirefoxSidebarActionApi,
} from "@/utils/sidepanel-visibility";

export const OPEN_DASHBOARD_MESSAGE_TYPE = "mbk.dashboard.open";

export interface OpenDashboardMessage {
	type: typeof OPEN_DASHBOARD_MESSAGE_TYPE;
	hash?: string;
}

export interface DashboardBrowserApi {
	runtime: {
		// biome-ignore lint/style/useNamingConvention: WebExtension runtime.getURL API
		getURL(path: "/dashboard.html"): string;
		sendMessage?(
			message: OpenDashboardMessage | CloseSidepanelMessage,
		): Promise<unknown>;
	};
	tabs: {
		query(queryInfo: { url: string }): Promise<
			Array<{
				id?: number;
				windowId?: number;
			}>
		>;
		update(
			tabId: number,
			updateProperties: {
				active: boolean;
				url?: string;
			},
		): Promise<unknown>;
		create(createProperties: { url: string }): Promise<{
			id?: number;
			windowId?: number;
		}>;
	};
	windows: {
		update(
			windowId: number,
			updateInfo: {
				focused: boolean;
			},
		): Promise<unknown>;
	};
	sidePanel?: Pick<ChromiumSidePanelApi, "setOptions" | "close">;
	sidebarAction?: Pick<FirefoxSidebarActionApi, "close">;
}

export const isOpenDashboardMessage = (
	value: unknown,
): value is OpenDashboardMessage => {
	if (typeof value !== "object" || value === null) {
		return false;
	}
	const record = value as {
		type?: unknown;
		hash?: unknown;
	};
	return (
		record.type === OPEN_DASHBOARD_MESSAGE_TYPE &&
		(record.hash === undefined || typeof record.hash === "string")
	);
};

/**
 * Open or focus the extension's Dashboard web page (`dashboard.html`) in a
 * browser tab. Designed to run in the background script so closing or hiding
 * the sidepanel cannot interrupt tab activation or window focusing.
 */
export const openDashboardTab = async (
	hash = "",
	api: DashboardBrowserApi = browser as DashboardBrowserApi,
): Promise<void> => {
	const baseUrl = api.runtime.getURL("/dashboard.html");
	const targetUrl = hash ? `${baseUrl}${hash}` : baseUrl;
	const existing = await api.tabs.query({
		url: `${baseUrl}*`,
	});
	const tab = existing[0];
	if (tab?.id !== undefined) {
		// Disable Chromium's sidepanel on the target tab and close the open
		// global sidepanel in its window before activating the Dashboard tab.
		await api.sidePanel
			?.setOptions({
				tabId: tab.id,
				enabled: false,
			})
			.catch(() => {});
		if (api.sidePanel) {
			await closeSidepanelInWindow(api, tab.windowId);
		}
		await api.tabs.update(tab.id, {
			active: true,
			...(hash
				? {
						url: targetUrl,
					}
				: {}),
		});
		if (tab.windowId !== undefined) {
			await api.windows.update(tab.windowId, {
				focused: true,
			});
		}
		return;
	}
	const created = await api.tabs.create({
		url: targetUrl,
	});
	if (created?.id !== undefined) {
		await api.sidePanel
			?.setOptions({
				tabId: created.id,
				enabled: false,
			})
			.catch(() => {});
	}
	if (api.sidePanel) {
		await closeSidepanelInWindow(api, created?.windowId);
	}
};

/**
 * Request the background script to open or focus the Dashboard web page.
 *
 * On Firefox, synchronously invokes `sidebarAction.close()` inside the caller's
 * click gesture right after enqueueing the background message so closing the
 * sidebar cannot lose the user gesture or abort tab creation/focusing.
 */
export const openDashboard = async (
	hash = "",
	api: DashboardBrowserApi = browser as DashboardBrowserApi,
): Promise<void> => {
	const message: OpenDashboardMessage = {
		type: OPEN_DASHBOARD_MESSAGE_TYPE,
		...(hash
			? {
					hash,
				}
			: {}),
	};

	const sendPromise = api.runtime.sendMessage?.(message);
	const closePromise = api.sidebarAction?.close?.().catch(() => {});

	if (sendPromise) {
		try {
			await sendPromise;
			await closePromise;
			return;
		} catch {
			// Fall back to direct tab opening if no background listener responded.
			if (closePromise) {
				await closePromise;
				return;
			}
		}
	}

	await closePromise;
	await openDashboardTab(hash, api);
};

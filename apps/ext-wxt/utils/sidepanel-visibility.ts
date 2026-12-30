/**
 * Controls when the extension's browser sidepanel is visible.
 *
 * On Chromium (MV3 `sidePanel`), the manifest's global `default_path` keeps
 * the sidepanel persistent across regular web tabs. Because Chromium does not
 * hide an already-open global sidepanel when only `setOptions({ tabId, enabled: false })`
 * is called, we:
 * 1. Disable `openPanelOnActionClick` and handle toolbar clicks in
 *    `action.onClicked` synchronously (toggling on normal tabs, suppressing and
 *    closing on this extension's own pages).
 * 2. Close the active window's sidepanel via `sidePanel.close({ windowId })`
 *    (falling back to a `mbk.sidepanel.close` message for Chromium < 141) and
 *    disable the tab option whenever an active tab displays one of this
 *    extension's own pages (`chrome-extension://<this-id>/*`).
 * 3. Re-enable a tab only if it was previously disabled and navigates away.
 *
 * On Firefox (MV2 `sidebarAction`), the sidebar is window-scoped and
 * `sidebarAction.close()` requires a user gesture, so the toolbar click
 * handler inspects the active tab synchronously: toggling on normal tabs, and
 * closing (never opening) on this extension's own pages.
 */

export const DEFAULT_SIDEPANEL_PATH = "sidepanel.html";
export const CLOSE_SIDEPANEL_MESSAGE_TYPE = "mbk.sidepanel.close";

export interface CloseSidepanelMessage {
	type: typeof CLOSE_SIDEPANEL_MESSAGE_TYPE;
	windowId?: number;
}

export const isCloseSidepanelMessage = (
	value: unknown,
): value is CloseSidepanelMessage => {
	if (typeof value !== "object" || value === null) {
		return false;
	}
	const record = value as {
		type?: unknown;
		windowId?: unknown;
	};
	return (
		record.type === CLOSE_SIDEPANEL_MESSAGE_TYPE &&
		(record.windowId === undefined || typeof record.windowId === "number")
	);
};

export interface SidepanelTabLike {
	id?: number;
	url?: string;
	pendingUrl?: string;
	windowId?: number;
	active?: boolean;
}

export interface SidepanelOptions {
	tabId?: number;
	path?: string;
	enabled?: boolean;
}

export interface SidepanelTarget {
	tabId?: number;
	windowId?: number;
}

export interface ChromiumSidePanelApi {
	setPanelBehavior(behavior: {
		openPanelOnActionClick: boolean;
	}): Promise<void>;
	setOptions(options: SidepanelOptions): Promise<void>;
	getOptions?(options: { tabId?: number }): Promise<{
		path?: string;
		enabled?: boolean;
	}>;
	open?(options: SidepanelTarget): Promise<void>;
	close?(options: SidepanelTarget): Promise<void>;
	onOpened?: {
		addListener(callback: (info: SidepanelTarget) => void): void;
	};
	onClosed?: {
		addListener(callback: (info: SidepanelTarget) => void): void;
	};
}

export interface FirefoxSidebarActionApi {
	toggle(): Promise<void>;
	close?(): Promise<void>;
}

export interface ToolbarActionApi {
	onClicked: {
		addListener(callback: (tab?: SidepanelTabLike) => void): void;
	};
}

/**
 * Minimal browser API surface needed to manage sidepanel visibility.
 * Declared locally because the `@wxt-dev/browser` version `wxt` resolves
 * predates `sidePanel` and never covered Firefox's `sidebarAction`.
 */
export interface SidepanelVisibilityBrowser {
	runtime: {
		// biome-ignore lint/style/useNamingConvention: WebExtension runtime.getURL API
		getURL(path: "/"): string;
		sendMessage?(message: CloseSidepanelMessage): Promise<unknown>;
	};
	tabs: {
		query(queryInfo: Record<string, never>): Promise<SidepanelTabLike[]>;
		get(tabId: number): Promise<SidepanelTabLike>;
		onCreated: {
			addListener(callback: (tab: SidepanelTabLike) => void): void;
		};
		onUpdated: {
			addListener(
				callback: (
					tabId: number,
					changeInfo: {
						url?: string;
						status?: string;
					},
					tab: SidepanelTabLike,
				) => void,
			): void;
		};
		onActivated: {
			addListener(callback: (activeInfo: { tabId: number }) => void): void;
		};
		onRemoved?: {
			addListener(callback: (tabId: number) => void): void;
		};
	};
	sidePanel?: ChromiumSidePanelApi;
	sidebarAction?: FirefoxSidebarActionApi;
	action?: ToolbarActionApi;
	browserAction?: ToolbarActionApi;
}

const normalizeOriginPrefix = (extensionBaseUrl: string): string =>
	extensionBaseUrl.endsWith("/") ? extensionBaseUrl : `${extensionBaseUrl}/`;

/**
 * Returns `true` when `url` belongs to this extension's own origin
 * (`chrome-extension://<this-id>/...` or `moz-extension://<this-id>/...`).
 */
export const isOwnExtensionPage = (
	url: string | undefined,
	extensionBaseUrl: string,
): boolean => {
	if (!(url && extensionBaseUrl)) {
		return false;
	}
	return url.startsWith(normalizeOriginPrefix(extensionBaseUrl));
};

/**
 * Picks the most current URL for a tab, preferring an explicit `changeInfo.url`
 * or `pendingUrl` so navigations to extension pages are caught before commit.
 */
export const resolveTabUrl = (
	tab?: SidepanelTabLike,
	changeInfo?: {
		url?: string;
	},
): string | undefined => {
	const candidate = changeInfo?.url || tab?.pendingUrl || tab?.url;
	return candidate || undefined;
};

/**
 * Closes an open Chromium sidepanel in `windowId`. Uses `sidePanel.close` on
 * Chromium 141+ and falls back to broadcasting `mbk.sidepanel.close` for older
 * Chromium builds so the sidepanel document can call `window.close()`.
 */
export const closeSidepanelInWindow = async (
	api: {
		sidePanel?: Pick<ChromiumSidePanelApi, "close">;
		runtime: {
			sendMessage?(message: CloseSidepanelMessage): Promise<unknown>;
		};
	},
	windowId: number | undefined,
): Promise<void> => {
	if (windowId === undefined) {
		return;
	}
	if (api.sidePanel?.close) {
		await api.sidePanel
			.close({
				windowId,
			})
			.catch(() => {});
		return;
	}
	await api.runtime
		.sendMessage?.({
			type: CLOSE_SIDEPANEL_MESSAGE_TYPE,
			windowId,
		})
		.catch(() => {});
};

/**
 * Synchronizes a single Chromium tab's sidepanel enabled state and closes the
 * window's open global sidepanel when an active tab displays an own extension
 * page.
 *
 * - Own extension page -> disables the sidepanel on `tabId`, and if `active`
 *   with a `windowId`, closes the open global sidepanel in that window.
 * - Non-extension page -> re-enables `tabId` only if it was previously
 *   disabled (checked via `disabledTabIds` and `sidePanel.getOptions` so
 *   re-enabling survives MV3 service worker restarts without attaching
 *   tab-specific overrides to normal tabs).
 */
export const syncTabSidepanel = async ({
	sidePanel,
	tabId,
	url,
	extensionBaseUrl,
	disabledTabIds,
	active,
	windowId,
	onCloseWindow,
}: {
	sidePanel: ChromiumSidePanelApi;
	tabId: number;
	url: string | undefined;
	extensionBaseUrl: string;
	disabledTabIds?: Set<number>;
	active?: boolean;
	windowId?: number;
	onCloseWindow?: (windowId: number) => Promise<void> | void;
}): Promise<void> => {
	if (!url) {
		return;
	}

	if (isOwnExtensionPage(url, extensionBaseUrl)) {
		disabledTabIds?.add(tabId);
		await sidePanel.setOptions({
			tabId,
			enabled: false,
		});
		if (active && windowId !== undefined) {
			await onCloseWindow?.(windowId);
		}
		return;
	}

	let wasDisabled = disabledTabIds?.has(tabId) ?? false;
	if (!wasDisabled && sidePanel.getOptions) {
		const current = await sidePanel.getOptions({
			tabId,
		});
		wasDisabled = current.enabled === false;
	}

	if (!wasDisabled) {
		return;
	}

	disabledTabIds?.delete(tabId);
	await sidePanel.setOptions({
		tabId,
		path: DEFAULT_SIDEPANEL_PATH,
		enabled: true,
	});
};

/** Reconciles all currently open Chromium tabs on background startup. */
export const reconcileExistingTabs = async (
	api: SidepanelVisibilityBrowser,
	disabledTabIds: Set<number>,
	onCloseWindow?: (windowId: number) => Promise<void> | void,
): Promise<void> => {
	const { sidePanel } = api;
	if (!sidePanel) {
		return;
	}
	const extensionBaseUrl = api.runtime.getURL("/");
	const tabs = await api.tabs.query({});
	await Promise.all(
		tabs.map(async (tab) => {
			if (tab.id === undefined) {
				return;
			}
			try {
				await syncTabSidepanel({
					sidePanel,
					tabId: tab.id,
					url: resolveTabUrl(tab),
					extensionBaseUrl,
					disabledTabIds,
					active: tab.active,
					windowId: tab.windowId,
					onCloseWindow,
				});
			} catch {
				// Ignore tabs that close mid-reconciliation.
			}
		}),
	);
};

/**
 * Registers toolbar action behavior and extension-page sidepanel hiding.
 *
 * Must be called synchronously during `defineBackground.main()` so MV3 wakes
 * the service worker for tab lifecycle events.
 */
export const registerSidepanelVisibility = (
	api: SidepanelVisibilityBrowser,
): void => {
	const { sidePanel, sidebarAction, action, browserAction } = api;
	const extensionBaseUrl = api.runtime.getURL("/");
	const toolbarButton = action ?? browserAction;

	if (sidePanel) {
		const disabledTabIds = new Set<number>();
		const openWindowIds = new Set<number>();

		sidePanel.onOpened?.addListener((info) => {
			if (info.windowId !== undefined) {
				openWindowIds.add(info.windowId);
			}
		});
		sidePanel.onClosed?.addListener((info) => {
			if (info.windowId !== undefined) {
				openWindowIds.delete(info.windowId);
			}
		});

		const closeWindow = async (windowId: number) => {
			openWindowIds.delete(windowId);
			await closeSidepanelInWindow(api, windowId);
		};

		// When `sidePanel.open` and `action.onClicked` are available, take over
		// toolbar clicks so clicking the icon on an own extension page never opens
		// the global sidepanel, while normal web pages still toggle cleanly.
		if (sidePanel.open && toolbarButton) {
			const openPanel = sidePanel.open.bind(sidePanel);
			void sidePanel
				.setPanelBehavior({
					openPanelOnActionClick: false,
				})
				.catch((error: unknown) => {
					console.error("Failed to configure sidepanel click behavior", error);
				});

			toolbarButton.onClicked.addListener((tab) => {
				const windowId = tab?.windowId;
				if (windowId === undefined) {
					return;
				}
				if (isOwnExtensionPage(resolveTabUrl(tab), extensionBaseUrl)) {
					void closeWindow(windowId);
					return;
				}
				if (openWindowIds.has(windowId) && sidePanel.close) {
					void closeWindow(windowId);
					return;
				}
				// Call synchronously inside onClicked to preserve Chromium's user gesture.
				void openPanel({
					windowId,
				}).catch((error: unknown) => {
					console.error("Failed to open the sidepanel on action click", error);
				});
			});
		} else {
			void sidePanel
				.setPanelBehavior({
					openPanelOnActionClick: true,
				})
				.catch((error: unknown) => {
					console.error("Failed to open the sidepanel on action click", error);
				});
		}

		const syncSafely = (
			tabId: number,
			url: string | undefined,
			active?: boolean,
			windowId?: number,
		) => {
			void syncTabSidepanel({
				sidePanel,
				tabId,
				url,
				extensionBaseUrl,
				disabledTabIds,
				active,
				windowId,
				onCloseWindow: closeWindow,
			}).catch(() => {
				// Tabs may close between event dispatch and setOptions/getOptions.
			});
		};

		api.tabs.onCreated.addListener((tab) => {
			if (tab.id === undefined) {
				return;
			}
			syncSafely(tab.id, resolveTabUrl(tab), tab.active, tab.windowId);
		});

		api.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
			if (!(changeInfo.url || changeInfo.status)) {
				return;
			}
			syncSafely(
				tabId,
				resolveTabUrl(tab, changeInfo),
				tab.active,
				tab.windowId,
			);
		});

		api.tabs.onActivated.addListener(({ tabId }) => {
			void api.tabs
				.get(tabId)
				.then((tab) =>
					syncSafely(tabId, resolveTabUrl(tab), true, tab.windowId),
				)
				.catch(() => {
					// Tab closed before tabs.get resolved.
				});
		});

		api.tabs.onRemoved?.addListener((tabId) => {
			disabledTabIds.delete(tabId);
		});

		void reconcileExistingTabs(api, disabledTabIds, closeWindow).catch(() => {
			// Best-effort startup pass.
		});
		return;
	}

	if (!(sidebarAction && toolbarButton)) {
		return;
	}

	toolbarButton.onClicked.addListener((tab) => {
		// Inspect tab.url synchronously so Firefox preserves the user gesture
		// required by sidebarAction.close() and sidebarAction.toggle().
		if (isOwnExtensionPage(resolveTabUrl(tab), extensionBaseUrl)) {
			void sidebarAction.close?.().catch(() => {});
			return;
		}
		void sidebarAction.toggle().catch(() => {});
	});
};

import type {
	Func,
	HumanHintTabResult,
	ShowHumanHintParams,
} from "@mcp-browser-kit/types";
import type {
	BrowserInfo,
	ExtensionInfo,
	ExtensionTabInfo,
	ExtensionWindowInfo,
	FillProgress,
	FillTextOptions,
	LoadTabContextOptions,
	PageSaveFormat,
	PageSaveResult,
	Screenshot,
	ScrollDirection,
	Selection,
	TabContext,
	TabSettledState,
} from "../types";

export interface BrowserDriverOutputPort {
	getTabs(): Promise<ExtensionTabInfo[]>;
	getWindows(): Promise<ExtensionWindowInfo[]>;
	getBrowserInfo(): Promise<BrowserInfo>;
	getExtensionInfo(): Promise<ExtensionInfo>;
	getBrowserId(): Promise<string>;
	openTab(
		url: string,
		windowId: string,
	): Promise<{
		tabId: string;
		windowId: string;
	}>;
	loadTabContext(
		tabId: string,
		options?: LoadTabContextOptions,
	): Promise<TabContext>;
	/**
	 * Wait until the tab finished loading and its top-frame content script is
	 * responsive. When the document changed since `previousDocumentId`, also
	 * wait for the new document's DOM to go quiet.
	 */
	waitForTabSettled(
		tabId: string,
		previousDocumentId?: string,
	): Promise<TabSettledState>;
	closeTab(tabId: string): Promise<void>;
	captureTab(tabId: string): Promise<Screenshot>;
	savePage(tabId: string, format: PageSaveFormat): Promise<PageSaveResult>;
	getSelection(tabId: string): Promise<Selection>;
	scrollPage(
		tabId: string,
		direction: ScrollDirection,
		amount?: number,
	): Promise<void>;
	scrollElement(
		tabId: string,
		readableTreePath: string,
		direction: ScrollDirection,
		amount?: number,
	): Promise<void>;
	clickOnCoordinates(tabId: string, x: number, y: number): Promise<void>;
	/** Resolves with progress when only part of `value` was written. */
	fillTextToCoordinates(
		tabId: string,
		x: number,
		y: number,
		value: string,
		options?: FillTextOptions,
	): Promise<FillProgress | undefined>;
	hitEnterOnCoordinates(tabId: string, x: number, y: number): Promise<void>;
	clickOnElementByReadablePath(
		tabId: string,
		readableTreePath: string,
	): Promise<void>;
	/** Resolves with progress when only part of `value` was written. */
	fillTextToElementByReadablePath(
		tabId: string,
		readableTreePath: string,
		value: string,
		options?: FillTextOptions,
	): Promise<FillProgress | undefined>;
	hitEnterOnElementByReadablePath(
		tabId: string,
		readableTreePath: string,
	): Promise<void>;
	getElementHtmlByReadablePath(
		tabId: string,
		readableTreePath: string,
	): Promise<string>;
	showHumanHint(
		tabId: string,
		params: ShowHumanHintParams,
		humanMessage: string,
	): Promise<HumanHintTabResult>;
	invokeJsFn(tabId: string, fnBodyCode: string): Promise<unknown>;
	/** Establish the RPC link to tab content scripts; returns an unlink function. */
	linkRpc(): Func;
	/** Tear down the RPC link to tab content scripts. */
	unlinkRpc(): void;
}

export const BrowserDriverOutputPort = Symbol("BrowserDriverOutputPort");

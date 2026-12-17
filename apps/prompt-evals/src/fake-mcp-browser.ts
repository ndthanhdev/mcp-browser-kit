import type { ReadableElementRecord } from "@mcp-browser-kit/core-extension";
import type { FieldState, McpToolCall } from "./assertions";
import {
	type ElementsFixture,
	type ElementsFixtureName,
	elements,
	extensionContexts,
	type McpContextFixture,
	mcpContexts,
	pageText,
} from "./fixtures";

export interface FakeMcpBrowserOptions {
	/** Defaults to `mv3` so tests that make the model discover tabs still have some. */
	context?: McpContextFixture;
	elements?: ElementsFixtureName;
}

type Input = Record<string, unknown>;

const PAGE_SIZE = 1000;
/** Characters a fill sends as keystrokes per call, as in the extension. */
const KEYSTROKES_MAX_CHARS = 100;
/** Characters of `next` in a partial fill's progress, as in the extension. */
const NEXT_PREVIEW_CHARS = 20;

const ACTION_STATUS_RECORD: ReadableElementRecord = [
	"f1:e90",
	"status",
	"Action completed",
];

/** Page-change text for actions: a visible change, so the model does not read success as a no-op and retry. */
const ACTION_DONE = [
	"Done. Page changed (1 added, 0 removed).",
	"```diff",
	`+ ${JSON.stringify(ACTION_STATUS_RECORD)}`,
	"```",
].join("\n");

const ok = (value: unknown): string =>
	JSON.stringify({
		ok: true,
		value,
	});

const fail = (reason: string): string =>
	JSON.stringify({
		ok: false,
		reason,
	});

const fieldKey = (tabId: string, readablePath: string): string =>
	`${tabId}/${readablePath}`;

/** Page-change text for a fill, in the server's format: the field's record before and after. */
const describeFill = (
	before: ReadableElementRecord,
	after: ReadableElementRecord,
): string =>
	JSON.stringify(before) === JSON.stringify(after)
		? "Done. No readable elements changed."
		: [
				"Done. Page changed (1 added, 1 removed).",
				"```diff",
				`- ${JSON.stringify(before)}`,
				`+ ${JSON.stringify(after)}`,
				"```",
			].join("\n");

class ToolError extends Error {}

/**
 * Stands in for the MCP server with a connected browser: records every tool
 * call and answers from fixtures. Reading tools return the same data the
 * prompt shows; action tools succeed with an unchanged page, so the model can
 * keep going after reading and its later calls are graded too. Fills by
 * readablePath follow the extension's rules for text fields and keep the
 * field's content, which reading tools then report.
 */
export class FakeMcpBrowser {
	readonly calls: McpToolCall[] = [];
	private readonly contextName: McpContextFixture;
	private readonly elementsName?: ElementsFixtureName;
	private readonly snapshots = new Map<string, string>();
	private readonly fieldStates = new Map<string, FieldState>();
	private readonly checked = new Set<string>();
	private readonly openedTabs: Array<{
		id: string;
		windowId: string;
		tabUri: string;
		url: string;
		title: string;
		active: boolean;
	}> = [];
	private readonly completedActions = new Set<string>();
	private readonly navigatedTabs = new Map<
		string,
		{
			url: string;
			title: string;
		}
	>();

	constructor(options: FakeMcpBrowserOptions) {
		this.contextName = options.context ?? "mv3";
		this.elementsName = options.elements;
	}

	/** Fields the model filled, with their content at the end of the test. */
	get fields(): FieldState[] {
		return [
			...this.fieldStates.values(),
		];
	}

	call = (name: string, input: Input, required: string[] = []): string => {
		this.calls.push({
			name,
			input,
		});
		const missing = required.filter((key) => input[key] === undefined);
		if (missing.length > 0) {
			// The real server rejects these in schema validation, before any browser call.
			return `MCP error -32602: Input validation error: missing required ${missing.join(", ")}`;
		}
		try {
			return this.run(name, input);
		} catch (error) {
			if (error instanceof ToolError) return fail(error.message);
			throw error;
		}
	};

	private run(name: string, input: Input): string {
		if (name === "getContext") {
			const base = mcpContexts[this.contextName];
			if (this.openedTabs.length === 0) {
				return JSON.stringify(base, null, 2);
			}
			return JSON.stringify(
				{
					...base,
					browsers: base.browsers.map((browser, idx) =>
						idx === 0
							? {
									...browser,
									tabs: [
										...browser.tabs,
										...this.openedTabs,
									],
								}
							: browser,
					),
				},
				null,
				2,
			);
		}
		this.checkSupported(name);
		switch (name) {
			case "getReadableText":
				return ok(this.snapshot("readable-text", this.text(input)));
			case "getReadableElements":
				return ok({
					snapshotId: `s-${this.elementsName ?? "empty"}-${this.tabId(input)}`,
					data: this.records(input),
					hasNextPage: false,
					totalPages: 1,
				});
			case "getReadableElementHtml": {
				const [, role, text] = this.element(input);
				return ok(`<div role="${role}">${text}</div>`);
			}
			case "getSnapshotPage":
				return ok(this.snapshotPage(input));
			case "getSelection":
				this.tab(input);
				return ok({
					selectedText: "",
				});
			case "captureTab":
				this.tab(input);
				return ok({
					width: 1280,
					height: 800,
					mimeType: "image/png",
					data: "",
				});
			case "savePage": {
				const format = (input.format as string | undefined) ?? "zip";
				return ok({
					filename: `${this.tab(input).title}.${format}`,
					bytes: 48_213,
					format,
					resourceCount: 12,
					skipped: [],
				});
			}
			case "openTab": {
				const tabId = String(1900 + this.openedTabs.length);
				const url = String(input.url ?? "");
				const windowId = String(input.windowId ?? "");
				const browserId = String(input.browserId ?? "");
				this.openedTabs.push({
					id: tabId,
					windowId,
					tabUri: `bk:///browsers/${browserId}/tabs/${tabId}`,
					url,
					title: url,
					active: true,
				});
				return ok({
					browserId,
					windowId,
					tabId,
				});
			}
			case "closeTab":
				this.tab(input);
				return ok({});
			case "invokeJsFn":
				this.tab(input);
				return ok(7);
			case "fillTextToElement":
				return this.fill(input);
			case "clickOnElement": {
				const [readablePath, role, text] = this.element(input);
				const tab = this.tab(input);
				if (role === "link") {
					const slug =
						text
							.toLowerCase()
							.replace(/[^a-z0-9]+/g, "-")
							.replace(/^-|-$/g, "") || "page";
					const nextUrl = `${new URL(tab.url).origin}/${slug}`;
					this.navigatedTabs.set(tab.id, {
						url: nextUrl,
						title: text,
					});
					return `Done. Navigated to ${nextUrl} — read readable-elements for the new page.`;
				}
				if (role === "checkbox" || role === "radio") {
					const key = fieldKey(tab.id, readablePath);
					const before = this.element(input);
					if (role === "radio" || !this.checked.delete(key)) {
						this.checked.add(key);
					}
					return describeFill(before, this.element(input));
				}
				this.completedActions.add(tab.id);
				return ACTION_DONE;
			}
			case "showHumanHint": {
				if (input.action === "fill" && !String(input.value ?? "").trim()) {
					throw new ToolError("fill action requires value");
				}
				const hasPath = Boolean(String(input.readablePath ?? "").trim());
				const hasCoords = input.x !== undefined && input.y !== undefined;
				if (hasPath && hasCoords) {
					throw new ToolError("provide readablePath or x and y, not both");
				}
				if (!hasPath && !hasCoords) {
					throw new ToolError("provide readablePath or x and y");
				}
				if (hasPath) this.element(input);
				else this.tab(input);
				return JSON.stringify({
					humanMessage: `Please ${input.action} in the highlighted area: ${input.message}`,
					expiresInSeconds: 120,
				});
			}
			default:
				if (input.readablePath) this.element(input);
				else this.tab(input);
				this.completedActions.add(this.tabId(input));
				return ACTION_DONE;
		}
	}

	private checkSupported(name: string): void {
		const browser = mcpContexts[this.contextName].browsers[0];
		if (browser && "versionMismatch" in browser && browser.versionMismatch) {
			throw new ToolError(browser.versionMismatch.message);
		}
		const manifestVersion = browser?.extensionInfo.manifestVersion;
		const tools =
			manifestVersion === 2
				? extensionContexts.mv2.availableTools
				: extensionContexts.mv3.availableTools;
		const extensionName =
			name === "getReadableElementHtml" ? "getElementHtml" : name;
		const known = extensionContexts.mv2.availableTools as string[];
		if (
			known.includes(extensionName) &&
			!(tools as string[]).includes(extensionName)
		) {
			throw new ToolError(
				`${name} is not supported on manifest version ${manifestVersion}`,
			);
		}
	}

	private tabId(input: Input): string {
		return String(input.tabId ?? "");
	}

	private tab(input: Input) {
		const tabId = this.tabId(input);
		const tab =
			this.openedTabs.find((candidate) => candidate.id === tabId) ??
			mcpContexts[this.contextName].browsers
				.flatMap((browser) => browser.tabs)
				.find((candidate) => candidate.id === tabId);
		if (!tab) throw new ToolError(`Tab not found: ${tabId}`);
		return tab;
	}

	private fixture(input: Input): ElementsFixture | undefined {
		const tab = this.tab(input);
		// The test's elements fixture wins for its tab; other tabs show their
		// natural fixture, so a model that reads a tab itself finds its elements.
		const chosen = this.elementsName ? elements[this.elementsName] : undefined;
		return chosen?.tab.id === tab.id
			? chosen
			: Object.values(elements).find(
					(candidate) => candidate.tab.id === tab.id,
				);
	}

	private records(input: Input): ReadableElementRecord[] {
		const tabId = this.tabId(input);
		const navigated = this.navigatedTabs.get(tabId);
		if (navigated) {
			return [
				[
					"f1:e1",
					"heading",
					navigated.title,
				],
			];
		}
		const records: ReadableElementRecord[] = (
			this.fixture(input)?.records ?? []
		).map((record): ReadableElementRecord => {
			const key = fieldKey(tabId, record[0]);
			if (this.checked.has(key)) {
				return [
					record[0],
					record[1],
					record[2],
					"checked",
				];
			}
			const field = this.fieldStates.get(key);
			if (!field) return record;
			const [path, role, text] = record;
			return field.value
				? [
						path,
						role,
						text,
						field.value,
					]
				: [
						path,
						role,
						text,
					];
		});
		return this.completedActions.has(tabId)
			? [
					...records,
					ACTION_STATUS_RECORD,
				]
			: records;
	}

	private element(input: Input): ReadableElementRecord {
		const readablePath = String(input.readablePath ?? "");
		const record = this.records(input).find(([path]) => path === readablePath);
		if (!record) {
			throw new ToolError(`Element no longer exists: ${readablePath}`);
		}
		return record;
	}

	/**
	 * Fills a text field the way the extension does: `auto` types up to 100
	 * characters and inserts longer text, falling back to typing on fields that
	 * take only typed characters; a call types at most 100 characters and
	 * reports progress for the rest.
	 */
	private fill(input: Input): string {
		const before = this.element(input);
		const tabId = this.tabId(input);
		const [readablePath] = before;
		const chars = Array.from(String(input.value ?? ""));
		const method = input.method ?? "auto";
		const append = input.append === true;
		const typingOnly =
			this.fixture(input)?.typingOnly?.includes(readablePath) ?? false;

		const keystrokesFirst =
			method === "keystrokes" ||
			(method !== "insert" && chars.length <= KEYSTROKES_MAX_CHARS);
		if (method === "insert" && typingOnly) {
			throw new ToolError(
				`fillTextToElementByReadablePath(${readablePath}): all 2 strategies failed (exec-command: no verifiable effect; native-setter: no verifiable effect)`,
			);
		}
		const insert = !keystrokesFirst && !typingOnly;
		const written = insert
			? chars.length
			: Math.min(chars.length, KEYSTROKES_MAX_CHARS);

		const key = fieldKey(tabId, readablePath);
		const current = this.fieldStates.get(key) ?? {
			tabId,
			readablePath,
			value: before[3] ?? "",
			typed: 0,
			inserted: 0,
		};
		const kept = append
			? current
			: {
					...current,
					value: "",
					typed: 0,
					inserted: 0,
				};
		this.fieldStates.set(key, {
			...kept,
			value: kept.value + chars.slice(0, written).join(""),
			typed: kept.typed + (insert ? 0 : written),
			inserted: kept.inserted + (insert ? written : 0),
		});

		const change = describeFill(before, this.element(input));
		if (written === chars.length) return change;
		const next = chars.slice(written, written + NEXT_PREVIEW_CHARS).join("");
		return `Typed ${written} of ${chars.length} characters. Call again with append: true and the remaining ${chars.length - written} characters, starting with ${JSON.stringify(next)}.\n${change}`;
	}

	private text(input: Input): string {
		const tab = this.tab(input);
		const navigated = this.navigatedTabs.get(tab.id);
		if (navigated) return navigated.title;
		return (pageText as Record<string, string>)[tab.id] ?? tab.title;
	}

	private snapshot(type: string, text: string) {
		const snapshotId = `snap-${this.snapshots.size + 1}`;
		this.snapshots.set(snapshotId, text);
		return this.page(snapshotId, type, text, 1);
	}

	private snapshotPage(input: Input) {
		const snapshotId = String(input.snapshotId ?? "");
		const pageNumber = Number(input.pageNumber ?? 1);
		// Snapshots the prompt mentions but this fake never produced still page,
		// with filler text, so pagination prompts can be followed.
		const text =
			this.snapshots.get(snapshotId) ??
			Object.values(pageText).join(" ").repeat(8);
		return this.page(
			snapshotId,
			String(input.type ?? "readable-text"),
			text,
			pageNumber,
		);
	}

	private page(
		snapshotId: string,
		type: string,
		text: string,
		pageNumber: number,
	) {
		const totalPages = Math.max(1, Math.ceil(text.length / PAGE_SIZE));
		if (pageNumber < 1 || pageNumber > totalPages) {
			throw new ToolError(
				`Page ${pageNumber} out of range for snapshot ${snapshotId} (${totalPages} pages)`,
			);
		}
		const hasNextPage = pageNumber < totalPages;
		return {
			snapshotId,
			type,
			data: text.slice((pageNumber - 1) * PAGE_SIZE, pageNumber * PAGE_SIZE),
			hasNextPage,
			nextPageNumber: hasNextPage ? pageNumber + 1 : undefined,
			totalPages,
		};
	}
}

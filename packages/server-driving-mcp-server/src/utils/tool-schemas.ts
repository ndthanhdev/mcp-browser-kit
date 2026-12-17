import { z } from "zod";

const browserIdSchema = z
	.string()
	.describe("browserId from bk:///context browsers[].browserId");

const windowIdSchema = z
	.string()
	.describe("windowId from bk:///context browsers[].tabs[].windowId");

const tabIdSchema = z
	.string()
	.describe("tabId from bk:///context browsers[].tabs[].id");

const fillMethodSchema = z
	.enum([
		"auto",
		"keystrokes",
		"insert",
	])
	.optional()
	.describe(
		'How to write into text inputs and textareas: "auto" (default) sends keystrokes for up to 100 characters and inserts longer text in one step, falling back to keystrokes; "keystrokes" sends a key event per character, at most 100 per call; "insert" always writes the value in one step; use "insert" when typing would change the text (auto-indenting or bracket-closing editors)',
	);

const fillAppendSchema = z
	.boolean()
	.optional()
	.describe(
		"Add the text after the field's current content instead of replacing it: send only the new text when adding to existing content, or the rest of a partial fill",
	);

/** Identifies a tab: browserId + windowId + tabId, all read from context. */
export const tabRefSchema = {
	browserId: browserIdSchema,
	windowId: windowIdSchema,
	tabId: tabIdSchema,
};

/** Identifies a window: browserId + windowId, both read from context. */
export const windowRefSchema = {
	browserId: browserIdSchema,
	windowId: windowIdSchema,
};

/** Identifies a tab for resource-style reads: browserId + tabId. */
export const tabReadRefSchema = {
	browserId: browserIdSchema,
	tabId: tabIdSchema,
};

export const coordinateSchema = {
	...tabRefSchema,
	x: z
		.number()
		.describe(
			"X coordinate in pixels, e.g. from a recent captureTab screenshot (MV2)",
		),
	y: z
		.number()
		.describe(
			"Y coordinate in pixels, e.g. from a recent captureTab screenshot (MV2)",
		),
};

export const coordinateTextInputSchema = {
	...coordinateSchema,
	value: z.string().describe("Text to enter into the input field"),
	method: fillMethodSchema,
	append: fillAppendSchema,
};

export const readableElementSchema = {
	...tabRefSchema,
	readablePath: z
		.string()
		.describe(
			"Stable element id (e.g. f1:e1a) — first element of [path, role, text] tuple from readable-elements; not a CSS selector",
		),
};

export const readableElementTextInputSchema = {
	...readableElementSchema,
	value: z.string().describe("Text to enter into the input field"),
	method: fillMethodSchema,
	append: fillAppendSchema,
};

/** Identifies a single element for an HTML read: browserId + tabId + readablePath. */
export const tabReadableElementHtmlSchema = {
	...tabReadRefSchema,
	readablePath: z
		.string()
		.describe(
			"Stable element id (e.g. f1:e1a) — first element of a [path, role, text, value?] tuple from readable-elements; not a CSS selector",
		),
};

export const savePageSchema = {
	...tabRefSchema,
	format: z
		.enum([
			"zip",
			"html",
		])
		.optional()
		.describe(
			'Output format. "zip" (default) writes index.html plus an assets/ folder; "html" writes a single file with resources inlined as data: URIs',
		),
};

export const invokeJsFnSchema = {
	...tabRefSchema,
	fnBodyCode: z
		.string()
		.describe(
			"Function body only (no function wrapper). Example: return document.title; MV2 only",
		),
};

export const openTabSchema = {
	...windowRefSchema,
	url: z
		.string()
		.describe("URL to open, including scheme (e.g. https://example.com)"),
};

export const scrollPageSchema = {
	...tabRefSchema,
	direction: z
		.enum([
			"up",
			"down",
			"left",
			"right",
		])
		.describe("Direction to scroll the viewport"),
	amount: z
		.number()
		.int()
		.positive()
		.optional()
		.describe("Pixels to scroll; defaults to ~one viewport when omitted"),
};

export const scrollElementSchema = {
	...readableElementSchema,
	direction: z
		.enum([
			"up",
			"down",
			"left",
			"right",
		])
		.describe("Direction to scroll the element"),
	amount: z
		.number()
		.int()
		.positive()
		.optional()
		.describe(
			"Pixels to scroll; defaults to ~one element height/width when omitted",
		),
};

export const showHumanHintInputSchema = {
	...tabRefSchema,
	action: z
		.enum([
			"click",
			"fill",
			"hit-enter",
		])
		.describe("Manual step the human should take"),
	message: z
		.string()
		.describe("Human-facing instruction shown in browser callout and chat"),
	value: z
		.string()
		.optional()
		.describe("Required for fill — text the human should type"),
	readablePath: z
		.string()
		.optional()
		.describe(
			"Required target (unless x and y are provided): stable element id from readable-elements (e.g. f1:e1a); provide readablePath OR x+y, not both",
		),
	x: z
		.number()
		.optional()
		.describe(
			"X coordinate in pixels, e.g. from captureTab (MV2); provide this with y OR readablePath, not both",
		),
	y: z
		.number()
		.optional()
		.describe(
			"Y coordinate in pixels, e.g. from captureTab (MV2); provide this with x OR readablePath, not both",
		),
};

const humanHintTargetSchema = z.discriminatedUnion("type", [
	z.object({
		type: z.literal("readablePath"),
		readablePath: z.string(),
		label: z.string().optional(),
	}),
	z.object({
		type: z.literal("coordinates"),
		x: z.number(),
		y: z.number(),
	}),
]);

export const showHumanHintOutputSchema = {
	ok: z.boolean().describe("Whether the overlay was shown"),
	reason: z.string().optional().describe("Failure reason when ok is false"),
	action: z.enum([
		"click",
		"fill",
		"hit-enter",
	]),
	target: humanHintTargetSchema.optional(),
	value: z.string().optional(),
	message: z.string(),
	humanMessage: z
		.string()
		.describe("Ready-to-relay instruction for the person at the keyboard"),
	tab: z.object({
		title: z.string(),
		url: z.string(),
	}),
	expiresInSeconds: z.number(),
};

export const createOverOutputSchema = <T extends Record<string, z.ZodType>>(
	valueSchema: T,
) => ({
	ok: z.boolean().describe("Whether the operation succeeded"),
	value: z
		.object(valueSchema)
		.optional()
		.describe("Result value when ok is true"),
	reason: z.string().optional().describe("Error reason when ok is false"),
});

export const openTabOutputSchema = createOverOutputSchema({
	browserId: z.string().describe("browserId of the newly opened tab"),
	windowId: z.string().describe("windowId where the tab was opened"),
	tabId: z.string().describe("tabId of the newly opened tab"),
});

export const selectionOutputSchema = createOverOutputSchema({
	selectedText: z.string().describe("Selected text on the page"),
});

export const invokeJsFnOutputSchema = createOverOutputSchema({
	result: z.unknown().describe("Result returned by the JavaScript function"),
});

export const captureTabOutputSchema = createOverOutputSchema({
	width: z.number().describe("Width of the captured screenshot in pixels"),
	height: z.number().describe("Height of the captured screenshot in pixels"),
	mimeType: z.string().describe("MIME type of the captured image"),
	data: z.string().describe("Base64-encoded screenshot image data"),
});

export const savePageOutputSchema = createOverOutputSchema({
	filename: z.string().describe("Filename the page was saved as"),
	bytes: z.number().describe("Size of the saved artifact in bytes"),
	format: z.string().describe("Format the page was saved in"),
	resourceCount: z
		.number()
		.describe("Number of subresources embedded in the saved artifact"),
	skipped: z
		.array(
			z.object({
				url: z.string(),
				reason: z.string(),
			}),
		)
		.describe("Subresources that could not be embedded, with a reason each"),
});

export const actionOutputSchema = createOverOutputSchema({});

export const pageChangeOutputSchema = createOverOutputSchema({
	changed: z
		.boolean()
		.describe("Whether readable elements changed after the page settled"),
	navigated: z
		.boolean()
		.describe("Whether the action loaded a new document or route"),
	url: z.string().describe("Tab URL after the action settled"),
	added: z.number().describe("Readable elements added"),
	removed: z.number().describe("Readable elements removed"),
	tooLarge: z
		.boolean()
		.describe(
			"Diff omitted (too large or navigated); re-read readable-elements for the full snapshot",
		),
	diff: z
		.string()
		.optional()
		.describe(
			'Readable-elements diff: "+" added, "-" removed, "  " unchanged context, hunks separated by "@@"; element ids are stable',
		),
	detailsUnavailable: z
		.boolean()
		.optional()
		.describe(
			"The browser extension is outdated and cannot report what changed; re-read readable-elements to see the result",
		),
	partial: z
		.object({
			typed: z.number().describe("Characters written by this call"),
			total: z.number().describe("Characters in the value"),
			next: z
				.string()
				.describe("Up to the first 20 characters not yet written"),
		})
		.optional()
		.describe(
			"Present when a fill wrote only part of its text; send the rest with append: true, starting with next",
		),
});

export const snapshotPageSchema = {
	snapshotId: z
		.string()
		.describe(
			"The snapshotId returned from a previous getReadableText or getReadableElements call",
		),
	type: z
		.enum([
			"readable-text",
			"readable-elements",
			"readable-element-html",
		])
		.describe(
			"Content type: readable-text, readable-elements, or readable-element-html",
		),
	pageNumber: z
		.number()
		.int()
		.min(1)
		.describe(
			"Page number to retrieve (from nextPageNumber in a prior response)",
		),
};

type InferOverValue<T> = T extends {
	value: z.ZodOptional<infer V extends z.ZodType>;
}
	? z.infer<V>
	: Record<string, never>;

type ServerToolOverSchemaMap = {
	captureTab: typeof captureTabOutputSchema;
	savePage: typeof savePageOutputSchema;
	invokeJsFn: typeof invokeJsFnOutputSchema;
	openTab: typeof openTabOutputSchema;
	closeTab: typeof actionOutputSchema;
	getSelection: typeof selectionOutputSchema;
	clickOnCoordinates: typeof pageChangeOutputSchema;
	fillTextToCoordinates: typeof pageChangeOutputSchema;
	hitEnterOnCoordinates: typeof pageChangeOutputSchema;
	clickOnElement: typeof pageChangeOutputSchema;
	fillTextToElement: typeof pageChangeOutputSchema;
	hitEnterOnElement: typeof pageChangeOutputSchema;
	scrollPage: typeof pageChangeOutputSchema;
	scrollElement: typeof pageChangeOutputSchema;
	showHumanHint: typeof showHumanHintOutputSchema;
};

export type McpToolName = keyof ServerToolOverSchemaMap;

export interface ServerToolOverResult<T extends McpToolName> {
	ok: boolean;
	value?: InferOverValue<ServerToolOverSchemaMap[T]>;
	reason?: string;
}

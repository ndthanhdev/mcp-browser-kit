import { injectable } from "inversify";
import type { McpDescriptionsInputPort } from "../input-ports";

const PAGE_CHANGE_RETURNS =
	"Returns: after auto-waiting, value { changed, navigated, url, added, removed, tooLarge, diff? } — diff shows readable elements added (+), removed (-) and nearby unchanged ones, with their element ids. No diff when tooLarge or navigated: re-read readable-elements.";

const FILL_METHOD =
	'Method (text inputs and textareas only): omitted or "auto" sends keystrokes for up to 100 characters; longer text is inserted in one step, falling back to keystrokes if the field rejects it. "keystrokes" sends a key event for every character with a short pause after each: use it when the page reacts to individual key presses (autocomplete, character counters). "insert" writes the value in one step and never sends keystrokes: use it when typing would change the text, e.g. code editors that auto-indent lines or auto-close brackets and quotes. A call sends at most 100 keystrokes, so for longer text in keystroke-sensitive fields send pieces of up to 100 characters: the first without append, the rest with append: true.';

const FILL_APPEND =
	"append: true adds the text after the field's current content instead of replacing it (text inputs, textareas and rich-text editors; not date/time/color/range inputs). To add to a field that already has text, send only the new text with append: true; do not resend the whole content. When the result has value.partial { typed, total, next }, only typed of total characters were written: call again with append: true and the remaining text, which starts with next.";

@injectable()
export class McpDescriptionsUseCases implements McpDescriptionsInputPort {
	serverInstructions = (): string => {
		return [
			"MCP Browser Kit observes and controls connected browsers via an extension.",
			"",
			"Quick start (resources):",
			"1. resources/read -> bk:///context",
			"2. Find target tab in browsers[].tabs[] by matching url or title",
			"3. Read its ids: browserId (browsers[].browserId), windowId and tabId (browsers[].tabs[].windowId / .id); copy tabUri and extensionInfo.manifestVersion verbatim",
			"4. resources/read -> {tabUri}/readable-elements",
			"5. If hasNextPage, read bk:///snapshot-types/readable-elements/snapshots/{snapshotId}/pages/{nextPageNumber}",
			'6. Filter data tuples [path, role, text, value?] by role and text; use path (e.g. f1:e1a) as readablePath. value is appended only when the element has a current form value (text inputs/textarea/select) or is a checked checkbox/radio ("checked").',
			"7. Call tool with { browserId, windowId, tabId, ... }; always check structuredContent.ok — if false, re-read elements or showHumanHint",
			"",
			"Quick start (tools — for clients without resource support):",
			"1. getContext (no params) — same data as bk:///context",
			"2. getReadableElements({ browserId, tabId }) — same data as {tabUri}/readable-elements",
			"3. If hasNextPage, getSnapshotPage({ snapshotId, type, pageNumber })",
			"4. Use readablePath from the elements in interaction tools",
			"",
			"Context shape (bk:///context or getContext):",
			'{ "serverVersion": "10.1.0", "browsers": [{ "browserId": "<short-id>", "extensionInfo": { "manifestVersion": 3, "extensionVersion": "10.1.0" }, "versionMismatch?": { "update": "extension", "message": "..." }, "tabs": [{ "id": "<tabId>", "windowId": "<windowId>", "tabUri": "bk:///browsers/.../tabs/...", "url": "...", "title": "..." }] }] }',
			"- versionMismatch is present only when the extension's major version differs from the server's (or is unknown); every tool call to that browser fails. Relay versionMismatch.message to the user instead of retrying.",
			"",
			"Tool selection by manifestVersion:",
			"- MV2: all tools; prefer element tools; invokeJsFn only as last resort",
			"- MV3: clickOnElement, fillTextToElement, hitEnterOnElement, scrollPage, scrollElement, openTab, closeTab, getSelection, showHumanHint",
			"- MV3 blocked: captureTab, invokeJsFn — never call them on manifestVersion 3; if the user asks for a screenshot or page JS on MV3, tell them it requires MV2. Coordinate tools run on MV3, but without captureTab there is no reliable source for x/y — use element tools",
			"",
			"Error recovery:",
			"- Tab not found -> re-read bk:///context or call getContext",
			"- Version mismatch (update the extension / server) -> stop; tell the user the message — retrying won't help",
			"- Element no longer exists -> it was removed from the page; re-read readable-elements or call getReadableElements and pick its replacement",
			"- Page N out of range / No cached snapshot -> read page 1 first, use snapshotId from that response",
			"- captureTab/invokeJsFn not supported -> switch to element tools",
			"",
			"Complex inputs:",
			"- Custom dropdown/combobox/listbox (ARIA, React/MUI): clickOnElement the trigger -> the returned diff lists the new options with their paths (re-read readable-elements if the diff was too large) -> clickOnElement the option with matching text.",
			"- Custom datepicker popup: clickOnElement the field to open the calendar -> re-read elements -> click prev/next month then the day cell.",
			"- Native <input> date/time/color pickers: fillTextToElement with the exact value format (see fillTextToElement).",
			'- Rich-text editors (contenteditable: Quill, ProseMirror, Lexical, ...): listed with role "textbox" and their placeholder as text; fillTextToElement replaces their whole content, or adds to it with append: true (line breaks become paragraphs). Formatting (bold, lists, links) cannot be set this way.',
			"- Native <select>, by shape, verifying via re-read after each step. Listbox (multiple or size>1) shows options inline: clickOnElement the option, else MV2 invokeJsFn (set option.selected or .value/.selectedIndex, dispatch a bubbling change). Single-line dropdown (size=1) has a native popup that ignores synthetic clicks: MV2 invokeJsFn (set .value/.selectedIndex, dispatch change); MV3 best-effort clickOnElement select then option, then showHumanHint if unchanged.",
			"- Range slider: try fillTextToElement with the numeric value (subject to min/max/step); if it clamps or fails, MV2 -> invokeJsFn (set .value, dispatch input + change), MV3 -> showHumanHint.",
			'- Checkbox/radio: clickOnElement toggles it — except human-verification checkboxes (CAPTCHA, "I\'m not a robot", reCAPTCHA/hCaptcha/Turnstile), which must never be clicked: use showHumanHint. Checked state appears as the optional 4th tuple value "checked" (absent when unchecked), so check the tuple and avoid re-clicking a box already in the desired state.',
			'- File input (<input type=file>, often listed as a button with text like "Choose file", "Browse" or "Upload"): cannot be set by tools (browser security), and clicking it only opens an OS file dialog that tools cannot control. Never clickOnElement or fillTextToElement it; go straight to showHumanHint with action click on its readablePath and a message naming the file to pick.',
			"",
			"Page-modifying tools (click*, fillText*, hitEnter*, scroll*):",
			"- Auto-wait before acting: the target must be attached, visible, enabled (and editable for fill; stable and not covered for click), up to 5s",
			"- Auto-wait after acting: until the DOM is quiet, and for any navigation to finish loading",
			'- Result: value { changed, navigated, url, added, removed, tooLarge, diff? }. diff is a readable-elements diff: "+" added, "-" removed, "  " unchanged context, hunks separated by "@@"; every line carries the element id, usable right away',
			"- tooLarge or navigated -> no diff; re-read readable-elements. Element ids are stable: ids from earlier reads stay valid until that element is removed from the page",
			"",
			"Constraints:",
			"- browserId, windowId, tabId — source from bk:///context or getContext (browsers[].browserId and browsers[].tabs[].windowId / .id); do not invent them",
			"- readablePath is a stable element id (e.g. f1:e1a), not a CSS selector",
			"- Snapshots go stale after navigation; re-read after page changes",
			"- ok=true means the action ran and the page settled, not proof the intended state was reached — check the returned diff, or re-read elements or text to confirm critical results",
			"- Resource lists capped at 200 tabs; subscribe for resources/updated notifications",
		].join("\n");
	};

	captureTabInstruction = (): string => {
		return [
			"Screenshot a tab (MV2 only — blocked on manifestVersion 3; never call on MV3, tell the user screenshots require MV2).",
			"When: MV2 tabs only; you need pixel coordinates for coordinate tools.",
			"How: browserId, windowId, tabId from bk:///context; use returned dimensions to compute x/y.",
			"Requires: browserId, windowId, tabId.",
			"Returns: value { data (base64 image), width, height, mimeType } — use width/height to scale coordinates.",
			"Note: only the visible tab of a window can be captured, so the tab is activated first — this switches the user's view to it.",
			"Avoid: calling on manifestVersion 3 — use readable-elements instead.",
		].join("\n");
	};

	savePageInstruction = (): string => {
		return [
			"Save a tab's page to the user's download folder as a self-contained file.",
			"When: you need to archive a page for later; works on every browser and manifest version.",
			'How: format "zip" (default) writes index.html plus an assets/ folder — smaller, and the extracted folder is browsable and greppable. format "html" writes one file with resources inlined as data: URIs — larger, but opens by double-click.',
			"Requires: browserId, windowId, tabId. Optional: format.",
			"Returns: value { filename, bytes, format, resourceCount, skipped } — skipped lists resources that could not be embedded, with a reason each.",
			"Note: each call downloads one file in that tab's browser — call it once per page you want saved, not once per connected browser. The filename is derived from the page title; the agent cannot choose it. Scripts are never saved. Fonts, srcset and iframes are not embedded, and cross-origin resources without CORS headers appear in skipped.",
			"Avoid: assuming an empty skipped list — check it when fidelity matters.",
		].join("\n");
	};

	clickOnViewableElementInstruction = (): string => {
		return [
			"Click at pixel coordinates inside a tab.",
			"When: fallback when no readablePath is available.",
			"How: x/y from a recent captureTab screenshot (same width/height); browserId, windowId, tabId from context.",
			"Requires: browserId, windowId, tabId, x, y.",
			PAGE_CHANGE_RETURNS,
			"On ok=false: re-capture the tab and recompute x/y.",
			"Avoid: guessing x/y — on MV3 there is no captureTab, so use clickOnElement; prefer clickOnElement whenever readablePath exists.",
		].join("\n");
	};

	fillTextToViewableElementInstruction = (): string => {
		return [
			"Replace the text of the input, textarea or rich-text editor at (x, y), including inside iframes, or add to it with append: true.",
			"When: fallback for inputs without a readablePath.",
			"How: coordinates from recent captureTab; submit via clickOnCoordinates on submit button or hitEnterOnCoordinates.",
			"Requires: browserId, windowId, tabId, x, y, value; optional method, append.",
			FILL_METHOD,
			FILL_APPEND,
			PAGE_CHANGE_RETURNS,
			"On ok=false: re-capture the tab and recompute x/y.",
			"Avoid: guessing x/y — on MV3 there is no captureTab, so use fillTextToElement; prefer fillTextToElement whenever readablePath is available.",
		].join("\n");
	};

	hitEnterOnViewableElementInstruction = (): string => {
		return [
			"Focus the element at (x, y), including inside iframes, then press Enter to submit a form.",
			"When: fallback to submit when no submit button readablePath exists.",
			"How: coordinates from recent captureTab.",
			"Requires: browserId, windowId, tabId, x, y.",
			PAGE_CHANGE_RETURNS,
			"On ok=false: re-capture the tab and recompute x/y.",
			"Avoid: guessing x/y — on MV3 there is no captureTab, so use hitEnterOnElement; prefer hitEnterOnElement whenever readablePath is available.",
		].join("\n");
	};

	clickOnReadableElementInstruction = (): string => {
		return [
			"Click an element by readablePath.",
			"When: primary click method on MV2 and MV3.",
			"How: read {tabUri}/readable-elements; filter [path, role, text, value?] tuples by role and text; copy path exactly (e.g. f1:e1a) — not a CSS selector.",
			"Custom dropdown/combobox/datepicker: click the trigger to open it, then re-read readable-elements and click the option/day cell. Native <select>: clicking an option can work for listbox selects (multiple or size>1) but single-line dropdowns use a native popup that ignores synthetic clicks — those need invokeJsFn (MV2) or showHumanHint (MV3). Verify by re-reading and escalate. See Complex inputs.",
			"Requires: browserId, windowId, tabId, readablePath.",
			PAGE_CHANGE_RETURNS,
			"On ok=false: the reason says why (not visible, disabled, covered by <el>, detached); re-read readable-elements and pick a fresh id.",
			'Avoid: inventing paths; re-read elements after navigation if click fails. Never click CAPTCHA/"I\'m not a robot"/2FA elements — those are human-only steps; use showHumanHint. Never click a file input ("Choose file"/"Browse"/"Upload" button) — it opens an OS dialog that tools cannot control; use showHumanHint instead.',
		].join("\n");
	};

	fillTextToReadableElementInstruction = (): string => {
		return [
			"Replace the text of an <input>, <textarea> or contenteditable rich-text editor by readablePath, or add to it with append: true.",
			"When: primary fill method on MV2 and MV3. Also handles native <input> date/time/datetime-local/month/week/color/range when value is in the exact format (date YYYY-MM-DD, time HH:MM, datetime-local YYYY-MM-DDTHH:MM, month YYYY-MM, week YYYY-Www, color #rrggbb, range a number on its min/max/step grid).",
			"How: readablePath from first element of [path, role, text, value?] tuple in readable-elements. A <label> path fills its associated control; any element inside a rich-text editor fills the whole editor. Submit via clickOnElement on submit button or hitEnterOnElement.",
			"Requires: browserId, windowId, tabId, readablePath, value; optional method, append.",
			FILL_METHOD,
			FILL_APPEND,
			PAGE_CHANGE_RETURNS,
			"Note: fields that reformat input (masks, auto-casing, maxlength) succeed with the reformatted value; re-read the tuple's value to confirm what was stored.",
			"On ok=false: the reason says why (not visible, disabled, covered by <el>, detached, malformed value for the input type, element not fillable); fix the value or re-read readable-elements and pick a fresh id.",
			"Avoid: CSS selectors as readablePath; ids of elements that were removed or re-rendered. Does not work on checkboxes/radios (clickOnElement), native <select>, file inputs, or custom popup dropdowns/datepickers — use the strategy ladder under Complex inputs in server instructions.",
		].join("\n");
	};

	hitEnterOnReadableElementInstruction = (): string => {
		return [
			"Focus an element by readablePath then press Enter.",
			"When: submitting a form when no explicit submit button exists.",
			"How: readablePath from readable-elements tuple (stable element id like f1:e1a).",
			"Requires: browserId, windowId, tabId, readablePath.",
			PAGE_CHANGE_RETURNS,
			"On ok=false: the reason says why (not visible, disabled, covered by <el>, detached); re-read readable-elements and pick a fresh id.",
			"Avoid: using when a submit button readablePath is available — click it instead.",
		].join("\n");
	};

	invokeJsFnInstruction = (): string => {
		return [
			"Execute a JavaScript function body in the page context.",
			"When: MV2 only, and only when element/coordinate tools cannot accomplish the task — e.g. setting a native <select> (.value then dispatch change) or a range slider.",
			"How: fnBodyCode is the function body only (no function wrapper); use return to send a value back. Example: return document.title;",
			"Requires: browserId, windowId, tabId, fnBodyCode.",
			"Returns: value.result = whatever you return (must be JSON-serializable).",
			"Avoid: on manifestVersion 3; wrapping in function () { ... }.",
		].join("\n");
	};

	scrollPageInstruction = (): string => {
		return [
			"Scroll the page viewport in a direction.",
			"When: target content or elements are off-screen; reveal more of the page before reading or interacting. Works on MV2 and MV3 (no screenshot needed).",
			"How: direction is up/down/left/right; optional amount in pixels — omit it to scroll ~one viewport (a page). browserId, windowId, tabId from bk:///context.",
			"Requires: browserId, windowId, tabId, direction.",
			PAGE_CHANGE_RETURNS,
			"Already at that edge (nothing to scroll) is still ok=true.",
			"Avoid: assuming new elements exist — re-read readable-elements after scrolling, snapshots go stale.",
		].join("\n");
	};

	scrollElementInstruction = (): string => {
		return [
			"Scroll inside a scrollable element (a panel, list, or any container with its own scrollbar).",
			"When: content lives in a scrollable region that scrollPage (whole viewport) does not move — e.g. a chat panel or a long list inside a div. Works on MV2 and MV3 (no screenshot needed).",
			"How: readablePath from a readable-elements tuple; direction is up/down/left/right; optional amount in pixels — omit it to scroll ~90% of the element's size. The element at readablePath is scrolled, or its nearest scrollable ancestor when it isn't itself scrollable (so you can target an interactive child inside the panel). browserId, windowId, tabId from bk:///context.",
			"Requires: browserId, windowId, tabId, readablePath, direction.",
			PAGE_CHANGE_RETURNS,
			"Already at that edge, or no scrollable container found (nothing to scroll), is still ok=true.",
			"Avoid: using for whole-page scrolling — use scrollPage instead; re-read readable-elements after scrolling, snapshots go stale.",
		].join("\n");
	};

	closeTabInstruction = (): string => {
		return [
			"Close a tab. Irreversible.",
			"When: finished with a tab and no further interaction needed.",
			"How: browserId, windowId, tabId from bk:///context.",
			"Requires: browserId, windowId, tabId.",
			"Returns: ok=true once closed.",
			"Avoid: closing the tab you still need for further interactions.",
		].join("\n");
	};

	getSelectionInstruction = (): string => {
		return [
			"Get the user's current text selection in a tab.",
			"When: you need text the user has highlighted on the page.",
			"How: browserId, windowId, tabId from bk:///context.",
			"Requires: browserId, windowId, tabId.",
			"Returns: value.selectedText — empty string when nothing is selected.",
			"Avoid: expecting content when nothing is selected.",
		].join("\n");
	};

	openTabInstruction = (): string => {
		return [
			"Open a URL in a new tab.",
			"When: navigating to a page not already open.",
			"How: browserId and windowId from bk:///context; url must include scheme (https://); after success re-read context for the new tabId and wait for page load.",
			"Requires: browserId, windowId, url.",
			"Returns: value { browserId, windowId, tabId } — use the returned ids for follow-up calls.",
			"Avoid: interacting immediately — tab needs a moment to load.",
		].join("\n");
	};

	showHumanHintInstruction = (): string => {
		return [
			"Highlight an element and instruct the human to act when automation fails or the step is human-only.",
			'When: CAPTCHA, 2FA, irreversible confirmations, repeated tool failures, file inputs ("Choose file"/"Browse"/"Upload" — on MV2 and MV3, call this first instead of clicking), or MV3 inputs that tools cannot set (native <select>, range slider).',
			"How: provide exactly one target — readablePath (preferred) OR x and y, not both; fill action requires value.",
			"Requires: browserId, windowId, tabId, action (click | fill | hit-enter), message, and a target (readablePath preferred, or x and y).",
			"Returns: humanMessage (relay verbatim to the user) and expiresInSeconds.",
			"Avoid: both readablePath and coordinates.",
		].join("\n");
	};

	getContextInstruction = (): string => {
		return [
			"Get aggregated state of every connected browser.",
			"When: discovering available tabs before interacting — equivalent to reading the bk:///context resource.",
			"How: no parameters needed.",
			"Requires: nothing.",
			"Returns: serverVersion, browsers[] (each with browserId, extensionInfo, versionMismatch when the extension's major version differs from the server's, windows) and tabs (each with id (tabId), windowId, tabUri, url, title, active).",
			"Avoid: calling repeatedly in a tight loop — cache the result for the duration of a task.",
		].join("\n");
	};

	getReadableTextInstruction = (): string => {
		return [
			"Get the readable inner text of a tab.",
			"When: you need the text content of a page — equivalent to reading {tabUri}/readable-text resource.",
			"How: browserId and tabId from getContext or bk:///context.",
			"Requires: browserId, tabId.",
			"Returns: { snapshotId, data (text), hasNextPage, nextPageNumber, totalPages }.",
			"Pagination: if hasNextPage is true, call getSnapshotPage with the returned snapshotId and nextPageNumber.",
		].join("\n");
	};

	getReadableElementsInstruction = (): string => {
		return [
			"Get interactive elements of a tab as [path, role, text, value?] tuples.",
			"When: you need element paths for clickOnElement/fillTextToElement — equivalent to reading {tabUri}/readable-elements resource.",
			"How: browserId and tabId from getContext or bk:///context.",
			"Requires: browserId, tabId.",
			"Returns: { snapshotId, data ([path, role, text, value?] tuples), hasNextPage, nextPageNumber, totalPages }.",
			"path is a stable element id (e.g. f1:e1a) — use as readablePath in interaction tools.",
			"Pagination: if hasNextPage is true, call getSnapshotPage with the returned snapshotId and nextPageNumber.",
		].join("\n");
	};

	getReadableElementHtmlInstruction = (): string => {
		return [
			"Get the outerHTML of a single element by readablePath.",
			"When: you need the exact markup (attributes, classes, nested structure) of one element — equivalent to reading {tabUri}/readable-element-html/<readablePath>.",
			"How: get readablePath from a readable-elements tuple (first field); browserId and tabId from getContext or bk:///context.",
			"Requires: browserId, tabId, readablePath (stable element id e.g. f1:e1a, not a CSS selector).",
			"Returns: { snapshotId, data (HTML), hasNextPage, nextPageNumber, totalPages }.",
			"Pagination: if hasNextPage is true, call getSnapshotPage with the returned snapshotId, type readable-element-html, and nextPageNumber.",
		].join("\n");
	};

	getSnapshotPageInstruction = (): string => {
		return [
			"Get a continuation page for a readable-text, readable-elements, or readable-element-html snapshot.",
			"When: a previous getReadableText, getReadableElements, or getReadableElementHtml call returned hasNextPage=true.",
			"How: use the snapshotId and nextPageNumber from the previous response.",
			"Requires: snapshotId, type (readable-text | readable-elements | readable-element-html), pageNumber.",
			"Returns: same shape as the original call — { snapshotId, data, hasNextPage, nextPageNumber, totalPages }.",
			"Avoid: calling without first fetching page 1 via getReadableText, getReadableElements, or getReadableElementHtml.",
		].join("\n");
	};

	contextResourceDescription = (): string => {
		return [
			"Aggregated state of every connected browser — read this first.",
			"browserId is on each browsers[] entry; tabId (id), windowId, and tabUri are on each entry in browsers[].tabs[].",
			"extensionInfo.manifestVersion on each browser gates available tools (2 = all, 3 = element tools only).",
			"A browser with versionMismatch can't be used until the extension or server is updated; relay versionMismatch.message to the user.",
			"Example pointer: browsers[0].tabs[0].tabUri -> append /readable-elements to interact.",
		].join(" ");
	};

	bkResourceTemplateDescription = (): string => {
		return [
			"Per-browser and per-tab resources under bk:///{+resourceId}:",
			"bk:///browsers/<shortId> — full browser snapshot",
			"bk:///browsers/<shortId>/tabs/<tabId> — tab metadata (shortId is the browserId)",
			"bk:///browsers/<shortId>/tabs/<tabId>/readable-text — readable text snapshot (page 1 only)",
			"bk:///browsers/<shortId>/tabs/<tabId>/readable-elements — readable elements snapshot (page 1 only)",
			"bk:///browsers/<shortId>/tabs/<tabId>/readable-element-html/<readablePath> — outerHTML of one element (page 1 only)",
			"bk:///snapshot-types/<type>/snapshots/<snapshotId>/pages/<N> — page 2+ for readable-text, readable-elements, and readable-element-html (use snapshotId from page 1)",
		].join("\n");
	};

	browserResourceDescription = (
		tabCount: number,
		windowCount: number,
		shortId: string,
	): string => {
		return `${tabCount} tab${tabCount === 1 ? "" : "s"} · ${windowCount} window${windowCount === 1 ? "" : "s"} · ${shortId}`;
	};

	tabResourceDescription = (
		url: string,
		browserName: string,
		active: boolean,
	): string => {
		const host = this.hostnameOf(url);
		const base = `${host || url} · ${browserName}`;
		return active ? `${base} (active)` : base;
	};

	tabReadableTextDescription = (tabId: string): string => {
		return [
			`Snapshot inner text for tab ${tabId}.`,
			"Returns JSON with snapshotId, data (text), hasNextPage, nextPageNumber, totalPages.",
			"Page 2+: bk:///snapshot-types/readable-text/snapshots/<snapshotId>/pages/<nextPageNumber> — tab URIs do not support /pages/N.",
		].join(" ");
	};

	tabReadableElementsDescription = (tabId: string): string => {
		return [
			`Snapshot interactive elements for tab ${tabId}.`,
			"Returns JSON with snapshotId, data ([path, role, text, value?] tuples), hasNextPage, nextPageNumber, totalPages.",
			"path is a stable element id (e.g. f1:e1a) — use as readablePath, not a CSS selector.",
			"Page 2+: bk:///snapshot-types/readable-elements/snapshots/<snapshotId>/pages/<nextPageNumber>.",
		].join(" ");
	};

	tabReadableElementHtmlDescription = (
		tabId: string,
		readablePath: string,
	): string => {
		return [
			`outerHTML of element ${readablePath} in tab ${tabId}.`,
			"Returns JSON with snapshotId, data (HTML), hasNextPage, nextPageNumber, totalPages.",
			"readablePath is a stable element id (e.g. f1:e1a) from a readable-elements tuple, not a CSS selector.",
			"Page 2+: bk:///snapshot-types/readable-element-html/snapshots/<snapshotId>/pages/<nextPageNumber>.",
		].join(" ");
	};

	private hostnameOf(url: string): string {
		try {
			return new URL(url).hostname;
		} catch {
			return url;
		}
	}
}

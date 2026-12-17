import type { FillMethod, FillProgress } from "@mcp-browser-kit/core-extension";
import { config } from "../config";

/** Characters of `next` in a {@link FillProgress}. */
const NEXT_PREVIEW_CHARS = 20;

/**
 * Which method a fill of a text input or textarea tries first. An omitted
 * method means `auto`, which sends keystrokes for values up to the per-call
 * keystroke cap and inserts longer ones in one step; whether keystrokes stay
 * as a fallback depends on the method being explicit. Counts Unicode code
 * points.
 */
export const resolveFillMethod = (
	method: FillMethod | undefined,
	value: string,
): "keystrokes" | "insert" => {
	if (method === "keystrokes" || method === "insert") return method;
	return Array.from(value).length > config.keystrokesMaxChars
		? "insert"
		: "keystrokes";
};

/**
 * Progress for a fill that wrote `written` of `chars`, or `undefined` when it
 * wrote everything.
 */
export const fillProgress = (
	chars: readonly string[],
	written: number,
): FillProgress | undefined =>
	written < chars.length
		? {
				typed: written,
				total: chars.length,
				next: chars.slice(written, written + NEXT_PREVIEW_CHARS).join(""),
			}
		: undefined;

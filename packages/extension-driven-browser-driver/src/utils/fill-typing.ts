import type { FillProgress, FillTyping } from "@mcp-browser-kit/core-extension";
import { config } from "../config";

/** Characters of `next` in a {@link FillProgress}. */
const NEXT_PREVIEW_CHARS = 20;

/**
 * Which approach a fill of a text input or textarea tries first. An omitted
 * mode means `auto`, which types values up to the per-call typing cap and
 * inserts longer ones in one step; whether typing stays as a fallback depends
 * on the mode being explicit. Counts Unicode code points.
 */
export const resolveFillTyping = (
	mode: FillTyping | undefined,
	value: string,
): "human" | "fast" => {
	if (mode === "human" || mode === "fast") return mode;
	return Array.from(value).length > config.humanTypingMaxChars
		? "fast"
		: "human";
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

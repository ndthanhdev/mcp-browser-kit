import type { FillTyping } from "@mcp-browser-kit/core-extension";
import { config } from "../config";

/** Average of the 30–100 ms pause between typed bursts. */
export const AVERAGE_TYPING_PAUSE_MS = 65;

/**
 * Which approach a fill of a text input or textarea tries first. An omitted
 * mode means `auto`, which types short values and inserts long ones in one
 * step; whether typing stays as a fallback depends on the mode being explicit.
 */
export const resolveFillTyping = (
	mode: FillTyping | undefined,
	value: string,
): "human" | "fast" => {
	if (mode === "human" || mode === "fast") return mode;
	return value.length > config.autoFastTypingThreshold ? "fast" : "human";
};

/**
 * How many characters to type before the next pause so the rest of the value
 * fits in the time left: one while time is plentiful, growing as it runs out,
 * and everything remaining once less than one pause is left.
 */
export const typingBurstSize = (
	remainingChars: number,
	remainingMs: number,
): number => {
	const pausesLeft = Math.max(
		1,
		Math.floor(remainingMs / AVERAGE_TYPING_PAUSE_MS),
	);
	return Math.max(1, Math.ceil(remainingChars / pausesLeft));
};

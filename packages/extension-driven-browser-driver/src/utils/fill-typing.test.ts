import { describe, expect, it } from "vitest";
import { config } from "../config";
import { resolveFillTyping, typingBurstSize } from "./fill-typing";

const text = (length: number) => "a".repeat(length);

describe("resolveFillTyping", () => {
	const threshold = config.autoFastTypingThreshold;

	it.each([
		undefined,
		"auto",
	] as const)("types short values when mode is %s", (mode) => {
		expect(resolveFillTyping(mode, "")).toBe("human");
		expect(resolveFillTyping(mode, text(threshold))).toBe("human");
	});

	it.each([
		undefined,
		"auto",
	] as const)(
		"inserts values over the threshold in one step when mode is %s",
		(mode) => {
			expect(resolveFillTyping(mode, text(threshold + 1))).toBe("fast");
		},
	);

	it("keeps an explicit human mode for any length", () => {
		expect(resolveFillTyping("human", "hello")).toBe("human");
		expect(resolveFillTyping("human", text(10_000))).toBe("human");
	});

	it("keeps an explicit fast mode for any length", () => {
		expect(resolveFillTyping("fast", "hello")).toBe("fast");
		expect(resolveFillTyping("fast", text(10_000))).toBe("fast");
	});

	it("uses a 200-character threshold", () => {
		expect(threshold).toBe(200);
	});
});

describe("typingBurstSize", () => {
	it("types one character at a time while time is plentiful", () => {
		expect(typingBurstSize(200, 15_000)).toBe(1);
	});

	it("types long values in bursts that fit the time left", () => {
		expect(typingBurstSize(2_000, 15_000)).toBe(9);
	});

	it("types everything remaining once less than one pause is left", () => {
		expect(typingBurstSize(500, 64)).toBe(500);
		expect(typingBurstSize(500, 0)).toBe(500);
	});
});

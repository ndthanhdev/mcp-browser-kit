import { describe, expect, it } from "vitest";
import { config } from "../config";
import { fillProgress, resolveFillTyping } from "./fill-typing";

const text = (length: number) => "a".repeat(length);

describe("resolveFillTyping", () => {
	const cap = config.humanTypingMaxChars;

	it.each([
		undefined,
		"auto",
	] as const)("types values up to the cap when mode is %s", (mode) => {
		expect(resolveFillTyping(mode, "")).toBe("human");
		expect(resolveFillTyping(mode, text(cap))).toBe("human");
	});

	it.each([
		undefined,
		"auto",
	] as const)(
		"inserts values over the cap in one step when mode is %s",
		(mode) => {
			expect(resolveFillTyping(mode, text(cap + 1))).toBe("fast");
		},
	);

	it("counts emoji as one character each", () => {
		expect(resolveFillTyping(undefined, "😀".repeat(cap))).toBe("human");
		expect(resolveFillTyping(undefined, "😀".repeat(cap + 1))).toBe("fast");
	});

	it("keeps an explicit human mode for any length", () => {
		expect(resolveFillTyping("human", "hello")).toBe("human");
		expect(resolveFillTyping("human", text(10_000))).toBe("human");
	});

	it("keeps an explicit fast mode for any length", () => {
		expect(resolveFillTyping("fast", "hello")).toBe("fast");
		expect(resolveFillTyping("fast", text(10_000))).toBe("fast");
	});

	it("uses a 100-character cap", () => {
		expect(cap).toBe(100);
	});
});

describe("fillProgress", () => {
	const chars = Array.from("abcdefghijklmnopqrstuvwxyz");

	it("is undefined when everything was written", () => {
		expect(fillProgress(chars, chars.length)).toBeUndefined();
	});

	it("reports what was written and the next 20 characters", () => {
		expect(fillProgress(chars, 3)).toEqual({
			typed: 3,
			total: 26,
			next: "defghijklmnopqrstuvw",
		});
	});

	it("shortens next near the end", () => {
		expect(fillProgress(chars, 24)).toEqual({
			typed: 24,
			total: 26,
			next: "yz",
		});
	});

	it("keeps emoji whole in next", () => {
		expect(fillProgress(Array.from("ab😀😀"), 2)).toEqual({
			typed: 2,
			total: 4,
			next: "😀😀",
		});
	});
});

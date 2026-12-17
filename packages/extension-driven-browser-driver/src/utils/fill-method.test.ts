import { describe, expect, it } from "vitest";
import { config } from "../config";
import { fillProgress, resolveFillMethod } from "./fill-method";

const text = (length: number) => "a".repeat(length);

describe("resolveFillMethod", () => {
	const cap = config.keystrokesMaxChars;

	it.each([
		undefined,
		"auto",
	] as const)(
		"sends keystrokes for values up to the cap when method is %s",
		(method) => {
			expect(resolveFillMethod(method, "")).toBe("keystrokes");
			expect(resolveFillMethod(method, text(cap))).toBe("keystrokes");
		},
	);

	it.each([
		undefined,
		"auto",
	] as const)(
		"inserts values over the cap in one step when method is %s",
		(method) => {
			expect(resolveFillMethod(method, text(cap + 1))).toBe("insert");
		},
	);

	it("counts emoji as one character each", () => {
		expect(resolveFillMethod(undefined, "😀".repeat(cap))).toBe("keystrokes");
		expect(resolveFillMethod(undefined, "😀".repeat(cap + 1))).toBe("insert");
	});

	it("keeps explicit keystrokes for any length", () => {
		expect(resolveFillMethod("keystrokes", "hello")).toBe("keystrokes");
		expect(resolveFillMethod("keystrokes", text(10_000))).toBe("keystrokes");
	});

	it("keeps an explicit insert for any length", () => {
		expect(resolveFillMethod("insert", "hello")).toBe("insert");
		expect(resolveFillMethod("insert", text(10_000))).toBe("insert");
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

import type { Page } from "@playwright/test";
import { expect, test } from "../fixtures/ext-test";
import type { McpClientPageObject, TestAppPage } from "../pages";
import type { TabRef } from "../pages/mcp-client-page-object";
import { expectToBeDefined } from "../test-utils/assert-defined";

const SENTENCE = "The quick brown fox jumps over the lazy dog. ";

const textOfLength = (length: number): string =>
	SENTENCE.repeat(Math.ceil(length / SENTENCE.length)).slice(0, length);

const textOf = (result: unknown): string => {
	const first = (
		result as {
			content?: {
				type: string;
				text?: string;
			}[];
		}
	).content?.[0];
	return first?.type === "text" ? (first.text ?? "") : "";
};

type KeydownWindow = Window & {
	__keydownTimes?: number[];
};

/**
 * Records the time of every `keydown` on the element; returns a reader for
 * the timestamps.
 */
const recordKeydowns = async (page: Page, testId: string) => {
	await page.evaluate((id) => {
		const recorded = window as KeydownWindow;
		recorded.__keydownTimes = [];
		document
			.querySelector(`[data-testid="${id}"]`)
			?.addEventListener("keydown", () => {
				recorded.__keydownTimes?.push(performance.now());
			});
	}, testId);
	return () =>
		page.evaluate(() => (window as KeydownWindow).__keydownTimes ?? []);
};

const findTextareaPath = async (
	mcpClientPage: McpClientPageObject,
	tabUri: string,
	text: string,
): Promise<string> => {
	const elements = await mcpClientPage.readAllSnapshotElements(tabUri);
	const path = elements.find(
		(el) => el[1] === "textarea" && el[2]?.includes(text),
	)?.[0];
	expectToBeDefined(path);
	return path;
};

const openPage = async (
	testAppPage: TestAppPage,
	mcpClientPage: McpClientPageObject,
	urlPart: string,
	textareaText: string,
): Promise<{
	tab: TabRef;
	path: string;
}> => {
	const tab = await mcpClientPage.waitForTabByUrl(testAppPage.page, urlPart);
	const tabUri = await mcpClientPage.waitForTabUriByUrl(
		testAppPage.page,
		urlPart,
	);
	return {
		tab,
		path: await findTextareaPath(mcpClientPage, tabUri, textareaText),
	};
};

test.describe("Fill methods", () => {
	test.beforeEach(async ({ mcpClientPage }) => {
		test.setTimeout(30000);
		await mcpClientPage.startServer();
		await mcpClientPage.connect();
		await mcpClientPage.waitForBrowsers();
	});

	test.describe("on a React-controlled textarea", () => {
		const openFormTest = async (
			testAppPage: TestAppPage,
			mcpClientPage: McpClientPageObject,
		) => {
			await testAppPage.navigateToFormTest();
			const opened = await openPage(
				testAppPage,
				mcpClientPage,
				"form-test",
				"Enter your message",
			);
			const readKeydowns = await recordKeydowns(
				testAppPage.page,
				"message-textarea",
			);
			const locators = testAppPage.getFormTestLocators();
			const reactMessage = async () =>
				(
					JSON.parse((await locators.formState.textContent()) ?? "{}") as {
						message?: string;
					}
				).message;
			return {
				...opened,
				readKeydowns,
				textarea: locators.messageTextarea,
				reactMessage,
			};
		};

		test("types short text one key at a time by default", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, readKeydowns, textarea } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(50);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
			});

			expect(result.structuredContent?.ok).toBe(true);
			expect(result.structuredContent?.value?.partial).toBeUndefined();
			await expect(textarea).toHaveValue(value);
			expect(await readKeydowns()).toHaveLength(50);
		});

		test("inserts long text in one step by default", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, readKeydowns, textarea, reactMessage } =
				await openFormTest(testAppPage, mcpClientPage);
			const value = textOfLength(1_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
			});

			expect(result.structuredContent?.ok).toBe(true);
			expect(result.structuredContent?.value?.partial).toBeUndefined();
			await expect(textarea).toHaveValue(value);
			expect(await reactMessage()).toBe(value);
			expect(await readKeydowns()).toHaveLength(0);
		});

		test("insert fills very long text and syncs React state", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, textarea, reactMessage } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(10_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				method: "insert",
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue(value);
			expect(await reactMessage()).toBe(value);
		});

		test("keystrokes send a keydown for every character", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, readKeydowns, textarea } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value: "hello",
				method: "keystrokes",
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue("hello");
			expect(await readKeydowns()).toHaveLength(5);
		});

		test("keystrokes pause after every character", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, readKeydowns } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);

			await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value: textOfLength(20),
				method: "keystrokes",
			});

			const times = await readKeydowns();
			expect(times).toHaveLength(20);
			const gaps = times.slice(1).map((time, index) => time - times[index]);
			expect(Math.min(...gaps)).toBeGreaterThanOrEqual(30);
		});

		test("keystrokes type exactly 100 characters in one call", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, textarea } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(100);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				method: "keystrokes",
			});

			expect(result.structuredContent?.ok).toBe(true);
			expect(result.structuredContent?.value?.partial).toBeUndefined();
			await expect(textarea).toHaveValue(value);
		});

		test("keystrokes type the first 100 characters and report the rest", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, textarea, reactMessage } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(1_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				method: "keystrokes",
			});

			expect(result.structuredContent?.ok).toBe(true);
			expect(result.structuredContent?.value?.partial).toEqual({
				typed: 100,
				total: 1_000,
				next: value.slice(100, 120),
			});
			expect(textOf(result)).toContain("append: true");
			await expect(textarea).toHaveValue(value.slice(0, 100));
			expect(await reactMessage()).toBe(value.slice(0, 100));
			await testAppPage.page.waitForTimeout(2000);
			await expect(textarea).toHaveValue(value.slice(0, 100));
		});

		test("appends to the current text", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, textarea, reactMessage } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);

			await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value: "Hello ",
			});
			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value: "world",
				append: true,
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue("Hello world");
			expect(await reactMessage()).toBe("Hello world");
		});

		test("types long text across calls with append", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(90000);
			const { tab, path, readKeydowns, textarea } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(250);

			for (const [start, end] of [
				[
					0,
					100,
				],
				[
					100,
					200,
				],
				[
					200,
					250,
				],
			]) {
				const result = await mcpClientPage.callTool("fillTextToElement", {
					...tab,
					readablePath: path,
					value: value.slice(start, end),
					method: "keystrokes",
					append: start > 0,
				});
				expect(result.structuredContent?.ok).toBe(true);
				expect(result.structuredContent?.value?.partial).toBeUndefined();
			}

			await expect(textarea).toHaveValue(value);
			expect(await readKeydowns()).toHaveLength(250);
		});

		test("rejects an unknown method without touching the field", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, textarea } = await openFormTest(testAppPage, mcpClientPage);
			const box = await textarea.boundingBox();
			expectToBeDefined(box);

			const result = await mcpClientPage.callToolRaw("fillTextToCoordinates", {
				...tab,
				x: box.x + box.width / 2,
				y: box.y + box.height / 2,
				value: "hello",
				method: "slow",
			});

			expect(result.isError).toBe(true);
			expect(textOf(result)).toContain("Input validation error");
			await expect(textarea).toHaveValue("");
		});
	});

	test.describe("on a field that only accepts typed characters", () => {
		const openTypingTest = async (
			testAppPage: TestAppPage,
			mcpClientPage: McpClientPageObject,
			slowKeyMs?: number,
		) => {
			await testAppPage.navigateToTypingTest(slowKeyMs);
			const opened = await openPage(
				testAppPage,
				mcpClientPage,
				"typing-test",
				"Typing only",
			);
			const locators = testAppPage.getTypingTestLocators();
			return {
				...opened,
				textarea: locators.typingOnlyTextarea,
				typingState: locators.typingState,
			};
		};

		test("falls back to keystrokes for the first 100 characters by default", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, textarea, typingState } = await openTypingTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(1_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
			});

			expect(result.structuredContent?.ok).toBe(true);
			expect(result.structuredContent?.value?.partial).toMatchObject({
				typed: 100,
				total: 1_000,
			});
			await expect(textarea).toHaveValue(value.slice(0, 100));
			expect(await typingState.textContent()).toBe(value.slice(0, 100));
		});

		test("insert fails without changing the field", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			const { tab, path, textarea } = await openTypingTest(
				testAppPage,
				mcpClientPage,
			);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value: "hello",
				method: "insert",
			});

			expect(result.structuredContent?.ok).toBe(false);
			await expect(textarea).toHaveValue("");
		});

		test("continues from partial results until the whole text is in", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(120000);
			const { tab, path, textarea } = await openTypingTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(250);

			let remaining = value;
			let append = false;
			for (let call = 0; call < 5 && remaining; call++) {
				const result = await mcpClientPage.callTool("fillTextToElement", {
					...tab,
					readablePath: path,
					value: remaining,
					append,
				});
				expect(result.structuredContent?.ok).toBe(true);
				const partial = result.structuredContent?.value?.partial;
				if (!partial) {
					remaining = "";
					break;
				}
				remaining = remaining.slice(partial.typed);
				expect(remaining.startsWith(partial.next)).toBe(true);
				append = true;
			}

			expect(remaining).toBe("");
			await expect(textarea).toHaveValue(value);
		});

		test("reports progress when a slow page runs out of time", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, textarea } = await openTypingTest(
				testAppPage,
				mcpClientPage,
				150,
			);
			const value = textOfLength(100);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				method: "keystrokes",
			});

			expect(result.structuredContent?.ok).toBe(true);
			const partial = result.structuredContent?.value?.partial;
			expectToBeDefined(partial);
			expect(partial.total).toBe(100);
			expect(partial.typed).toBeGreaterThan(0);
			expect(partial.typed).toBeLessThan(100);
			await expect(textarea).toHaveValue(value.slice(0, partial.typed));
			await testAppPage.page.waitForTimeout(2000);
			await expect(textarea).toHaveValue(value.slice(0, partial.typed));
		});
	});
});

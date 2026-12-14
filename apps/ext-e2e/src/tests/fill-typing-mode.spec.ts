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
	__keydowns?: number;
};

/** Counts `keydown` events on the element; returns a reader for the count. */
const countKeydowns = async (page: Page, testId: string) => {
	await page.evaluate((id) => {
		const counted = window as KeydownWindow;
		counted.__keydowns = 0;
		document
			.querySelector(`[data-testid="${id}"]`)
			?.addEventListener("keydown", () => {
				counted.__keydowns = (counted.__keydowns ?? 0) + 1;
			});
	}, testId);
	return () => page.evaluate(() => (window as KeydownWindow).__keydowns ?? 0);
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

test.describe("Fill typing modes", () => {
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
			const readKeydowns = await countKeydowns(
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
			await expect(textarea).toHaveValue(value);
			expect(await readKeydowns()).toBe(50);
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
			await expect(textarea).toHaveValue(value);
			expect(await reactMessage()).toBe(value);
			expect(await readKeydowns()).toBe(0);
		});

		test("fast mode fills very long text and syncs React state", async ({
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
				typing: "fast",
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue(value);
			expect(await reactMessage()).toBe(value);
		});

		test("human mode sends a keydown for every character", async ({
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
				typing: "human",
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue("hello");
			expect(await readKeydowns()).toBe(5);
		});

		test("human mode types long text in full within the call", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, readKeydowns, textarea } = await openFormTest(
				testAppPage,
				mcpClientPage,
			);
			const value = textOfLength(2_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				typing: "human",
			});

			expect(result.structuredContent?.ok).toBe(true);
			await expect(textarea).toHaveValue(value);
			expect(await readKeydowns()).toBe(2_000);
			await testAppPage.page.waitForTimeout(2000);
			await expect(textarea).toHaveValue(value);
		});

		test("rejects an unknown typing mode without touching the field", async ({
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
				typing: "slow",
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

		test("falls back to typing long text by default", async ({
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
			await expect(textarea).toHaveValue(value);
			expect(await typingState.textContent()).toBe(value);
		});

		test("fast mode fails without changing the field", async ({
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
				typing: "fast",
			});

			expect(result.structuredContent?.ok).toBe(false);
			await expect(textarea).toHaveValue("");
		});

		test("reports how far typing got when a slow page runs out of time", async ({
			testAppPage,
			mcpClientPage,
		}) => {
			test.setTimeout(60000);
			const { tab, path, textarea } = await openTypingTest(
				testAppPage,
				mcpClientPage,
				10,
			);
			const value = textOfLength(2_000);

			const result = await mcpClientPage.callTool("fillTextToElement", {
				...tab,
				readablePath: path,
				value,
				typing: "human",
			});

			expect(result.structuredContent?.ok).toBe(false);
			expect(
				`${result.structuredContent?.reason ?? ""} ${textOf(result)}`,
			).toMatch(/Typed \d+ of 2000 characters/);
			const leftAfterCall = await textarea.inputValue();
			await testAppPage.page.waitForTimeout(2000);
			await expect(textarea).toHaveValue(leftAfterCall);
		});
	});
});

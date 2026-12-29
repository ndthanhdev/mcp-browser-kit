import path from "node:path";
import { defineConfig } from "vitest/config";

const aliasToSource = (name: string, entry: string) => [
	{
		find: new RegExp(`^@mcp-browser-kit/${name}/(.*)$`),
		replacement: `${path.resolve(import.meta.dirname, `../${name}/src`)}/$1`,
	},
	{
		find: new RegExp(`^@mcp-browser-kit/${name}$`),
		replacement: path.resolve(import.meta.dirname, entry),
	},
];

export default defineConfig({
	resolve: {
		alias: [
			...aliasToSource("core-extension", "../core-extension/src/index.ts"),
			...aliasToSource(
				"core-feature-flags",
				"../core-feature-flags/src/index.ts",
			),
			...aliasToSource("core-prompts", "../core-prompts/src/index.ts"),
			...aliasToSource("core-utils", "../core-utils/src/index.ts"),
			...aliasToSource("types", "../types/src/index.ts"),
		],
	},
	test: {
		environment: "node",
		include: [
			"src/**/*.test.ts",
		],
	},
});

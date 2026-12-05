import { defineConfig } from "@terrazzo/cli";
import css from "@terrazzo/plugin-css";
import { brandOutputs } from "./plugins/brand-outputs.ts";
import { splitTransition } from "./plugins/split-transition.ts";

export default defineConfig({
	tokens: [
		"./branding.resolver.json",
	],
	// Overridden by the `terrazzo-check` moon task to build into a scratch dir.
	outDir: process.env.TERRAZZO_OUT_DIR ?? "./src/generated/",
	plugins: [
		css({
			filename: "tokens.css",
			legacyHex: true,
			transform: splitTransition,
			permutations: [
				{
					input: {},
					prepare: (contents) => `:root {\n  ${contents}\n}`,
				},
				{
					// Same selector MUI's `colorSchemeSelector` uses in packages/ui-lib/src/theme.ts.
					input: {
						theme: "dark",
					},
					include: [
						"color.*",
					],
					exclude: [
						"color.*.*",
					],
					prepare: (contents) => `:root[data-theme="dark"] {\n  ${contents}\n}`,
				},
				{
					input: {
						"motion-preference": "reduced",
					},
					include: [
						"motion.*",
					],
					prepare: (contents) =>
						`@media (prefers-reduced-motion: reduce) {\n  :root {\n    ${contents}\n  }\n}`,
				},
			],
		}),
		brandOutputs(),
	],
});

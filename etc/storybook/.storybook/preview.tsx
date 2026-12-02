import { useColorScheme } from "@mui/material/styles";
import type { Preview } from "@storybook/react-vite";
import { useEffect } from "react";
import { MbkThemeProvider } from "@/theme/mbk-theme-provider";

// Note for future Tailwind-based story roots (e.g. apps/ext-e2e-test-app):
// import that project's CSS entry here so its utility classes are available.
// Nothing imports it today, so it is deliberately left out.

type ColorScheme = "system" | "light" | "dark";

/** Drives MUI's colour scheme from the toolbar's `scheme` global. */
const ColorSchemeSync = ({ scheme }: { scheme: ColorScheme }) => {
	const { setMode } = useColorScheme();
	useEffect(() => {
		setMode(scheme);
	}, [
		scheme,
		setMode,
	]);
	return null;
};

export default {
	parameters: {
		layout: "centered",
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
	globalTypes: {
		scheme: {
			description: "Brand colour scheme",
			toolbar: {
				title: "Scheme",
				icon: "contrast",
				dynamicTitle: true,
				items: [
					{
						value: "system",
						title: "System",
						icon: "browser",
					},
					{
						value: "light",
						title: "Light",
						icon: "sun",
					},
					{
						value: "dark",
						title: "Dark",
						icon: "moon",
					},
				],
			},
		},
	},
	initialGlobals: {
		scheme: "system",
	},
	decorators: [
		// Every MUI component in this workspace renders under MbkThemeProvider in
		// production, and several read custom tokens (e.g. `brand.surfaceElevated`)
		// that only exist on that theme. Applying it globally keeps stories honest.
		(Story, { globals }) => (
			<MbkThemeProvider>
				<ColorSchemeSync scheme={(globals.scheme as ColorScheme) ?? "system"} />
				<Story />
			</MbkThemeProvider>
		),
	],
} satisfies Preview;

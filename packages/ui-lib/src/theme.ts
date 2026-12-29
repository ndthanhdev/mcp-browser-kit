import { createTheme } from "@mui/material/styles";
import {
	type BrandColors,
	darkTokens,
	lightTokens,
	type MotionPreference,
	type MotionTimings,
	motionTokens,
	stateOpacity,
} from "./brand-tokens";

/**
 * Brand tokens that have no equivalent slot in MUI's palette. Declared here so
 * `theme.palette.brand.*` and `theme.vars.palette.brand.*` are type-safe.
 */
export interface BrandPalette {
	surfaceElevated: string;
	textInverse: string;
	link: string;
	focusRing: string;
}

declare module "@mui/material/styles" {
	interface Palette {
		brand: BrandPalette;
	}
	interface PaletteOptions {
		brand: BrandPalette;
	}
	interface Theme {
		/**
		 * Brand motion timings for the active motion preference, for animations
		 * MUI's `transitions` cannot express (keyframes, loops).
		 */
		motion: MotionTimings;
	}
	interface ThemeOptions {
		motion: MotionTimings;
	}
}

/** A filled colour channel, with brand inverse text on top of it. */
const filled = (main: string, tokens: BrandColors) => ({
	main,
	contrastText: tokens.textInverse,
});

/**
 * Map brand tokens onto MUI palette slots.
 *
 * Two names differ between the systems and are bridged here:
 * - brand `danger` becomes MUI `error` (MUI has no `danger` channel)
 * - brand `surface` becomes `background.paper`, `background` becomes
 *   `background.default`
 *
 * The remaining four (`surfaceElevated`, `textInverse`, `link`, `focusRing`)
 * have no MUI slot at all and are exposed under `palette.brand`.
 */
const paletteFromTokens = (tokens: BrandColors) => ({
	primary: filled(tokens.primary, tokens),
	secondary: filled(tokens.secondary, tokens),
	info: filled(tokens.info, tokens),
	success: filled(tokens.success, tokens),
	warning: filled(tokens.warning, tokens),
	error: filled(tokens.danger, tokens),
	background: {
		default: tokens.background,
		paper: tokens.surface,
	},
	text: {
		primary: tokens.textPrimary,
		secondary: tokens.textSecondary,
	},
	divider: tokens.border,
	brand: {
		surfaceElevated: tokens.surfaceElevated,
		textInverse: tokens.textInverse,
		link: tokens.link,
		focusRing: tokens.focusRing,
	},
	// MUI defaults `<AppBar color="default">` to its own grey scale.
	// biome-ignore lint/style/useNamingConvention: MUI's palette key.
	AppBar: {
		defaultBg: tokens.surface,
	},
	/*
	 * The brand derives its state colours from `opacity.state.*`. MUI's own
	 * defaults are 4% / 8% / 12%, so without these overrides any state colour
	 * MUI computes itself would quietly disagree with the brand definition.
	 */
	action: {
		hoverOpacity: stateOpacity.hover,
		selectedOpacity: stateOpacity.selected,
		focusOpacity: stateOpacity.focusVisible,
	},
});

/**
 * Map brand motion onto MUI's transition vocabulary, so every built-in
 * transition (ripples, `Collapse`, `Fade`, menus) runs on brand timings.
 */
const transitionsFromMotion = (motion: MotionTimings) => ({
	duration: {
		// Hover, press and toggle state changes.
		shortest: motion.feedback.duration,
		shorter: motion.feedback.duration,
		short: motion.feedback.duration,
		// Expand/collapse and other size or position changes.
		standard: motion.move.duration,
		complex: motion.move.duration,
		enteringScreen: motion.enter.duration,
		leavingScreen: motion.exit.duration,
	},
	easing: {
		easeInOut: motion.move.easing,
		easeOut: motion.enter.easing,
		easeIn: motion.exit.easing,
		sharp: motion.exit.easing,
	},
});

const focusOutline = (color: string) => ({
	outline: `2px solid ${color}`,
	outlineOffset: 2,
});

export const createMbkTheme = (motionPreference: MotionPreference) => {
	const motion = motionTokens[motionPreference];

	return createTheme({
		/*
		 * Emit CSS variables and switch schemes on `[data-theme="dark"]` — the
		 * same selector `packages/branding/src/generated/tokens.css` uses, so the
		 * two agree if that stylesheet is ever loaded alongside this theme.
		 */
		cssVariables: {
			colorSchemeSelector: '[data-theme="%s"]',
		},
		colorSchemes: {
			light: {
				palette: paletteFromTokens(lightTokens),
			},
			dark: {
				palette: paletteFromTokens(darkTokens),
			},
		},
		motion,
		transitions: transitionsFromMotion(motion),
		shape: {
			borderRadius: 8,
		},
		typography: {
			fontFamily: "Inter, system-ui, Avenir, Helvetica, Arial, sans-serif",
			fontSize: 16,
			body1: {
				fontSize: "1.0625rem",
				lineHeight: 1.6,
			},
			body2: {
				fontSize: "1rem",
				lineHeight: 1.65,
			},
			subtitle1: {
				fontSize: "1.0625rem",
				lineHeight: 1.5,
			},
			subtitle2: {
				fontSize: "0.95rem",
				lineHeight: 1.5,
			},
			caption: {
				fontSize: "0.8125rem",
				lineHeight: 1.5,
			},
			button: {
				fontSize: "0.9375rem",
			},
		},
		components: {
			// biome-ignore lint/style/useNamingConvention: MUI's component key.
			MuiCssBaseline: {
				styleOverrides: (theme) => {
					const thumbIdle = "transparent";
					const thumbVisible = `color-mix(in srgb, ${theme.vars.palette.text.primary} 22%, transparent)`;
					const thumbHover = `color-mix(in srgb, ${theme.vars.palette.text.primary} 40%, transparent)`;
					const thumbActive = `color-mix(in srgb, ${theme.vars.palette.text.primary} 55%, transparent)`;

					return {
						":focus-visible": focusOutline(theme.vars.palette.brand.focusRing),
						"*": {
							"--mbk-scrollbar-thumb": thumbIdle,
						},
						"*:hover, *:focus-within, *[data-mbk-scrolling='true']": {
							"--mbk-scrollbar-thumb": thumbVisible,
						},
						"*::-webkit-scrollbar": {
							width: 6,
							height: 6,
						},
						"*::-webkit-scrollbar-track": {
							backgroundColor: "transparent",
						},
						"*::-webkit-scrollbar-corner": {
							backgroundColor: "transparent",
						},
						"*::-webkit-scrollbar-thumb": {
							backgroundColor: "var(--mbk-scrollbar-thumb)",
							borderRadius: 9999,
						},
						"*::-webkit-scrollbar-thumb:hover": {
							backgroundColor: thumbHover,
						},
						"*::-webkit-scrollbar-thumb:active": {
							backgroundColor: thumbActive,
						},
						// Gate standard scrollbar properties so Chromium keeps custom
						// `::-webkit-scrollbar` pill rendering while Firefox gets thin
						// auto-hiding scrollbars.
						"@supports not selector(::-webkit-scrollbar)": {
							"*": {
								scrollbarWidth: "thin",
								scrollbarColor: "transparent transparent",
							},
							"*:hover, *:focus-within, *[data-mbk-scrolling='true']": {
								scrollbarColor: `${thumbVisible} transparent`,
							},
						},
					};
				},
			},
			// ButtonBase and Link reset `outline` and track keyboard focus with a
			// class instead, so the global rule above never reaches them.
			// biome-ignore lint/style/useNamingConvention: MUI's component key.
			MuiButtonBase: {
				styleOverrides: {
					root: ({ theme }) => ({
						"&.Mui-focusVisible": focusOutline(
							theme.vars.palette.brand.focusRing,
						),
					}),
				},
			},
			// biome-ignore lint/style/useNamingConvention: MUI's component key.
			MuiLink: {
				styleOverrides: {
					root: ({ theme }) => ({
						"&.Mui-focusVisible": focusOutline(
							theme.vars.palette.brand.focusRing,
						),
					}),
				},
			},
		},
	});
};

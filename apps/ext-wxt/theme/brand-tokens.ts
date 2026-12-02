/**
 * Brand design tokens, resolved from `packages/branding/tokens` (DTCG 2025.10)
 * by `moon run branding:terrazzo-build`. Nothing here restates a value, so the
 * palette cannot drift from the brand definition.
 */
import {
	type BrandColors,
	colorSchemes,
	type MotionTimings,
	motion,
	opacity,
} from "@mcp-browser-kit/branding";

export type {
	BrandColorName,
	BrandColors,
	MotionName,
	MotionTiming,
	MotionTimings,
} from "@mcp-browser-kit/branding";

export const lightTokens: BrandColors = colorSchemes.light;
export const darkTokens: BrandColors = colorSchemes.dark;

/** Alpha applied to a brand colour to derive its hover/selected/focus states. */
export const stateOpacity = opacity.state;

/** The user's motion preference, mirroring the resolver's `motion-preference` modifier. */
export type MotionPreference = "default" | "reduced";

export const motionTokens: Readonly<Record<MotionPreference, MotionTimings>> =
	motion;

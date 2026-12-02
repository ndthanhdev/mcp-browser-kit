import type {
	ColorValueNormalized,
	CubicBezierValue,
	DurationValue,
} from "@terrazzo/token-types";

export const toMilliseconds = ({ value, unit }: DurationValue) =>
	unit === "s" ? value * 1000 : value;

export const formatDuration = (duration: DurationValue) =>
	`${toMilliseconds(duration)}ms`;

export const formatCubicBezier = (curve: CubicBezierValue) =>
	`cubic-bezier(${curve.join(", ")})`;

const toHexByte = (component: number | null) =>
	Math.round((component ?? 0) * 255)
		.toString(16)
		.padStart(2, "0");

/** Every brand colour is opaque sRGB, so a 6-digit hex is lossless. */
export const formatHex = (color: ColorValueNormalized) => {
	if (color.colorSpace !== "srgb" || color.alpha !== 1) {
		throw new Error(
			`Brand colours must be opaque sRGB, got ${JSON.stringify(color)}`,
		);
	}
	return color.hex ?? `#${color.components.map(toHexByte).join("")}`;
};

/** `surface-elevated` → `surfaceElevated` */
export const toCamelCase = (kebab: string) =>
	kebab.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase());

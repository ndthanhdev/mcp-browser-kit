import { tokenToColor } from "@terrazzo/token-tools";
import type {
	ColorValueNormalized,
	CubicBezierValue,
	DurationValue,
} from "@terrazzo/token-types";
import Color from "colorjs.io";

export const toMilliseconds = ({ value, unit }: DurationValue) =>
	unit === "s" ? value * 1000 : value;

export const formatDuration = (duration: DurationValue) =>
	`${toMilliseconds(duration)}ms`;

export const formatCubicBezier = (curve: CubicBezierValue) =>
	`cubic-bezier(${curve.join(", ")})`;

/** Every brand colour is opaque, so a 6-digit sRGB hex is lossless. */
export const formatHex = (color: ColorValueNormalized) => {
	if (color.alpha !== 1) {
		throw new Error(
			`Brand colours must be opaque, got ${JSON.stringify(color)}`,
		);
	}
	return new Color(tokenToColor(color)).to("srgb").toString({
		format: "hex",
		collapse: false,
	});
};

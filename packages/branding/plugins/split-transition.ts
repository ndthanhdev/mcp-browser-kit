import type { TokenNormalized } from "@terrazzo/parser";
import {
	defaultAliasTransform,
	type TransformCSSValueOptions,
} from "@terrazzo/token-tools/css";
import { formatCubicBezier, formatDuration } from "./format.ts";

type TransitionPart = "duration" | "delay" | "timingFunction";

/**
 * plugin-css writes a transition token as a single shorthand variable.
 * Returning an object instead makes it also emit `--<token>-duration`,
 * `--<token>-delay` and `--<token>-timing-function`, so a component can use
 * only the part it needs (e.g. `animation-duration` for a looping keyframe).
 */
export const splitTransition = (
	token: TokenNormalized,
	options: TransformCSSValueOptions,
) => {
	if (token.$type !== "transition") {
		return undefined;
	}

	const toAlias = options.transformAlias ?? defaultAliasTransform;
	const part = (key: TransitionPart, literal: string) => {
		const reference = token.partialAliasOf?.[key];
		const referenced = reference ? options.tokensSet[reference] : undefined;
		return referenced ? toAlias(referenced) : literal;
	};

	return {
		duration: part("duration", formatDuration(token.$value.duration)),
		delay: part("delay", formatDuration(token.$value.delay)),
		"timing-function": part(
			"timingFunction",
			formatCubicBezier(token.$value.timingFunction),
		),
	};
};

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef } from "react";
import { type MotionName, type MotionTiming, motion } from "../src";
import defaultMotionTokens from "../tokens/motion-default.tokens.json";

type MotionPreference = keyof typeof motion;

const preferences = Object.keys(motion) as MotionPreference[];
const motionNames = Object.keys(motion.default) as MotionName[];

interface Demo {
	keyframes: Keyframe[];
	options?: Pick<KeyframeAnimationOptions, "direction" | "iterations">;
	/** Loops start on mount instead of waiting for Play. */
	autoplay?: boolean;
}

const demos: Record<MotionName, Demo> = {
	enter: {
		keyframes: [
			{
				opacity: 0,
				transform: "translateY(12px)",
			},
			{
				opacity: 1,
				transform: "none",
			},
		],
	},
	exit: {
		keyframes: [
			{
				opacity: 1,
				transform: "none",
			},
			{
				opacity: 0,
				transform: "translateY(6px)",
			},
		],
	},
	feedback: {
		keyframes: [
			{
				transform: "scale(1)",
			},
			{
				transform: "scale(0.9)",
			},
			{
				transform: "scale(1)",
			},
		],
	},
	move: {
		keyframes: [
			{
				transform: "translateX(0)",
			},
			{
				transform: "translateX(120px)",
			},
		],
		options: {
			direction: "alternate",
			iterations: 2,
		},
	},
	loop: {
		keyframes: [
			{
				opacity: 0.3,
				transform: "translateY(0)",
			},
			{
				opacity: 1,
				transform: "translateY(-6px)",
			},
			{
				opacity: 0.3,
				transform: "translateY(0)",
			},
		],
		options: {
			iterations: Number.POSITIVE_INFINITY,
		},
		autoplay: true,
	},
};

const parseCubicBezier = (easing: string) => {
	const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = (
		easing.match(/-?\d*\.?\d+/g) ?? []
	).map(Number);
	return {
		x1,
		y1,
		x2,
		y2,
	};
};

const curveSize = 64;
const curvePadding = 6;

/** Plots a `cubic-bezier()` easing as progress (y) over time (x). */
const EasingCurve = ({ easing }: { easing: string }) => {
	const { x1, y1, x2, y2 } = parseCubicBezier(easing);
	const point = (x: number, y: number) =>
		`${curvePadding + x * curveSize} ${curvePadding + (1 - y) * curveSize}`;
	const box = curveSize + curvePadding * 2;
	return (
		<Box
			component="svg"
			viewBox={`0 0 ${box} ${box}`}
			sx={{
				width: box,
				height: box,
				flexShrink: 0,
				color: "primary.main",
			}}
		>
			<title>{easing}</title>
			<rect
				x={curvePadding}
				y={curvePadding}
				width={curveSize}
				height={curveSize}
				fill="none"
				stroke="currentColor"
				strokeOpacity={0.2}
			/>
			<path
				d={`M ${point(0, 0)} C ${point(x1, y1)} ${point(x2, y2)} ${point(1, 1)}`}
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
			/>
		</Box>
	);
};

const MotionCard = ({
	name,
	timing,
}: {
	name: MotionName;
	timing: MotionTiming;
}) => {
	const target = useRef<HTMLDivElement>(null);
	const { keyframes, options, autoplay } = demos[name];
	const isInstant = timing.duration === 0;

	const play = () =>
		target.current?.animate(keyframes, {
			duration: timing.duration,
			delay: timing.delay,
			easing: timing.easing,
			...options,
		});

	useEffect(() => {
		if (!autoplay || isInstant) {
			return;
		}
		const animation = target.current?.animate(keyframes, {
			duration: timing.duration,
			delay: timing.delay,
			easing: timing.easing,
			...options,
		});
		return () => animation?.cancel();
	}, [
		autoplay,
		isInstant,
		keyframes,
		options,
		timing,
	]);

	return (
		<Stack
			spacing={1.5}
			sx={{
				width: 280,
				p: 2,
				borderRadius: 2,
				border: "1px solid",
				borderColor: "divider",
				bgcolor: "background.paper",
			}}
		>
			<Box>
				<Typography
					variant="subtitle1"
					sx={{
						fontWeight: 600,
					}}
				>
					{name}
				</Typography>
				<Typography variant="body2" color="text.secondary">
					{defaultMotionTokens.motion[name].$description}
				</Typography>
			</Box>
			<Stack
				direction="row"
				spacing={1.5}
				sx={{
					alignItems: "center",
				}}
			>
				<EasingCurve easing={timing.easing} />
				<Typography
					variant="caption"
					sx={{
						fontFamily: "monospace",
						lineHeight: 1.5,
					}}
				>
					duration {timing.duration}ms
					<br />
					delay {timing.delay}ms
					<br />
					{timing.easing}
				</Typography>
			</Stack>
			<Box
				sx={{
					height: 56,
					px: 1,
					display: "flex",
					alignItems: "center",
					borderRadius: 1,
					bgcolor: "background.default",
					overflow: "hidden",
				}}
			>
				<Box
					ref={target}
					sx={{
						width: 32,
						height: 32,
						borderRadius: name === "loop" ? "50%" : 1,
						bgcolor: "primary.main",
					}}
				/>
			</Box>
			{autoplay ? (
				<Typography variant="caption" color="text.secondary">
					{isInstant
						? "Loop disabled: the indicator stays still."
						: "Runs continuously."}
				</Typography>
			) : (
				<Stack
					direction="row"
					spacing={1}
					sx={{
						alignItems: "center",
					}}
				>
					<Button size="small" variant="outlined" onClick={play}>
						Play
					</Button>
					{isInstant && (
						<Typography variant="caption" color="text.secondary">
							Instant: no movement.
						</Typography>
					)}
				</Stack>
			)}
		</Stack>
	);
};

const MotionShowcase = ({ preference }: { preference: MotionPreference }) => (
	<Stack
		direction="row"
		useFlexGap
		sx={{
			flexWrap: "wrap",
			gap: 2,
		}}
	>
		{motionNames.map((name) => (
			<MotionCard
				key={`${preference}-${name}`}
				name={name}
				timing={motion[preference][name]}
			/>
		))}
	</Stack>
);

const meta = {
	title: "branding/Motion",
	component: MotionShowcase,
	parameters: {
		layout: "padded",
	},
	args: {
		preference: "default",
	},
	argTypes: {
		preference: {
			control: "inline-radio",
			options: preferences,
		},
	},
} satisfies Meta<typeof MotionShowcase>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The five motion roles at their default timings. The MUI theme maps them onto
 * `theme.transitions` and exposes them raw as `theme.motion`.
 */
export const Default: Story = {};

/**
 * What users with `prefers-reduced-motion: reduce` get: movement is instant
 * and loops stop, while `feedback` keeps its short timing so state changes stay
 * perceptible.
 */
export const Reduced: Story = {
	args: {
		preference: "reduced",
	},
};

/** Each role under both preferences, row by row. */
export const Comparison: Story = {
	parameters: {
		controls: {
			disable: true,
		},
	},
	render: () => (
		<Box
			sx={{
				display: "grid",
				gridTemplateColumns: `repeat(${preferences.length}, max-content)`,
				gap: 2,
			}}
		>
			{preferences.map((preference) => (
				<Typography key={preference} variant="overline">
					{preference}
				</Typography>
			))}
			{motionNames.flatMap((name) =>
				preferences.map((preference) => (
					<MotionCard
						key={`${preference}-${name}`}
						name={name}
						timing={motion[preference][name]}
					/>
				)),
			)}
		</Box>
	),
};

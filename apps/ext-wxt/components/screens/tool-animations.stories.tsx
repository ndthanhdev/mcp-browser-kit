import {
	playClickAnimationAdvance,
	playClickAnimationOnElement,
	playScanAnimation,
	playScanAnimationAdvance,
} from "@mcp-browser-kit/extension-driven-browser-driver/utils/animation-tools";
import {
	OVERLAY_ROOT_ID,
	showHumanHintOverlay,
} from "@mcp-browser-kit/extension-driven-browser-driver/utils/human-hint-overlay";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";

const removeHumanHint = () => {
	document.getElementById(OVERLAY_ROOT_ID)?.remove();
};

const ToolAnimationsPlayground = () => {
	const inputRef = useRef<HTMLInputElement>(null);
	const submitRef = useRef<HTMLButtonElement>(null);
	const checkoutRef = useRef<HTMLButtonElement>(null);
	const [activeLabel, setActiveLabel] = useState<string | null>(null);

	useEffect(() => removeHumanHint, []);

	const run = async (label: string, action: () => Promise<void>) => {
		if (activeLabel) {
			return;
		}
		setActiveLabel(label);
		try {
			await action();
		} finally {
			setActiveLabel(null);
		}
	};

	const playSequence = async () => {
		removeHumanHint();
		await playScanAnimation();
		if (inputRef.current) {
			await playClickAnimationOnElement(inputRef.current);
		}
		if (submitRef.current) {
			await playClickAnimationOnElement(submitRef.current);
		}
	};

	return (
		<Stack
			spacing={3}
			sx={{
				maxWidth: 680,
			}}
		>
			<Stack
				direction="row"
				spacing={1}
				useFlexGap
				sx={{
					flexWrap: "wrap",
					alignItems: "center",
				}}
			>
				<Button
					size="small"
					variant="contained"
					disabled={Boolean(activeLabel)}
					onClick={() => void run("Full sequence", playSequence)}
				>
					Play full sequence
				</Button>
				<Button
					size="small"
					variant="outlined"
					disabled={Boolean(activeLabel)}
					onClick={() =>
						void run("Scan", async () => {
							removeHumanHint();
							await playScanAnimation();
						})
					}
				>
					Scan page
				</Button>
				<Button
					size="small"
					variant="outlined"
					disabled={Boolean(activeLabel)}
					onClick={() =>
						void run("Click input", async () => {
							if (inputRef.current) {
								await playClickAnimationOnElement(inputRef.current);
							}
						})
					}
				>
					Click input
				</Button>
				<Button
					size="small"
					variant="outlined"
					disabled={Boolean(activeLabel)}
					onClick={() =>
						void run("Click submit", async () => {
							if (submitRef.current) {
								await playClickAnimationOnElement(submitRef.current);
							}
						})
					}
				>
					Click submit
				</Button>
				<Button
					size="small"
					variant="outlined"
					disabled={Boolean(activeLabel)}
					onClick={() =>
						void run("Human hint", async () => {
							if (checkoutRef.current) {
								await showHumanHintOverlay({
									targetKey: "demo-checkout",
									humanMessage:
										"Confirm payment details here to let the agent continue.",
									anchor: {
										type: "element",
										element: checkoutRef.current,
									},
								});
							}
						})
					}
				>
					Show human hint
				</Button>
				<Chip
					size="small"
					label={activeLabel ? `Playing: ${activeLabel}…` : "Idle"}
					color={activeLabel ? "success" : "default"}
					variant="outlined"
				/>
			</Stack>

			<Paper
				variant="outlined"
				sx={{
					p: 3,
					borderRadius: 2,
				}}
			>
				<Stack spacing={2}>
					<Box>
						<Typography
							variant="subtitle1"
							sx={{
								fontWeight: 600,
							}}
						>
							Sample target page
						</Typography>
						<Typography variant="body2" color="text.secondary">
							Trigger any browser-driver animation above to watch the real
							extension overlay play on these elements.
						</Typography>
					</Box>

					<Stack direction="row" spacing={1.5}>
						<TextField
							inputRef={inputRef}
							size="small"
							fullWidth
							defaultValue="wireless headphones"
							label="Search query"
						/>
						<Button ref={submitRef} variant="contained">
							Search
						</Button>
					</Stack>

					<Stack
						direction="row"
						spacing={1.5}
						sx={{
							alignItems: "center",
							justifyContent: "space-between",
							pt: 1,
						}}
					>
						<Typography variant="body2" color="text.secondary">
							Sensitive action requiring user confirmation
						</Typography>
						<Button ref={checkoutRef} variant="outlined" color="secondary">
							Complete checkout
						</Button>
					</Stack>
				</Stack>
			</Paper>
		</Stack>
	);
};

interface ClickCoordsDemoProps {
	size: number;
	color: string;
	duration: number;
	easing: string;
}

const ClickAtCoordinatesDemo = ({
	size,
	color,
	duration,
	easing,
}: ClickCoordsDemoProps) => {
	const surfaceRef = useRef<HTMLDivElement>(null);
	const [playing, setPlaying] = useState(false);
	const [lastPoint, setLastPoint] = useState<{
		x: number;
		y: number;
	} | null>(null);

	const triggerAt = async (x: number, y: number) => {
		if (playing) {
			return;
		}
		setPlaying(true);
		setLastPoint({
			x: Math.round(x),
			y: Math.round(y),
		});
		try {
			await playClickAnimationAdvance(x, y, {
				size,
				color,
				duration,
				easing,
			});
		} finally {
			setPlaying(false);
		}
	};

	const triggerCenter = () => {
		const rect = surfaceRef.current?.getBoundingClientRect();
		if (!rect) {
			return;
		}
		void triggerAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
	};

	return (
		<Stack
			spacing={2}
			sx={{
				maxWidth: 640,
			}}
		>
			<Stack
				direction="row"
				spacing={1.5}
				sx={{
					alignItems: "center",
				}}
			>
				<Button
					size="small"
					variant="contained"
					disabled={playing}
					onClick={triggerCenter}
				>
					Play at center
				</Button>
				<Typography variant="caption" color="text.secondary">
					{lastPoint
						? `Last click: (${lastPoint.x}, ${lastPoint.y})`
						: "Click anywhere inside the surface below."}
				</Typography>
			</Stack>

			<Paper
				ref={surfaceRef}
				variant="outlined"
				onClick={(event) => void triggerAt(event.clientX, event.clientY)}
				sx={{
					height: 280,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					borderStyle: "dashed",
					borderRadius: 2,
					cursor: playing ? "progress" : "crosshair",
					userSelect: "none",
				}}
			>
				<Typography variant="body2" color="text.secondary">
					{playing
						? "Playing click ripple…"
						: "Click anywhere here to trigger playClickAnimationAdvance(x, y)"}
				</Typography>
			</Paper>
		</Stack>
	);
};

const ClickOnElementDemo = () => {
	const primaryRef = useRef<HTMLButtonElement>(null);
	const secondaryRef = useRef<HTMLButtonElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const [playing, setPlaying] = useState(false);

	const trigger = async (element: HTMLElement | null) => {
		if (!element || playing) {
			return;
		}
		setPlaying(true);
		try {
			await playClickAnimationOnElement(element);
		} finally {
			setPlaying(false);
		}
	};

	return (
		<Stack
			spacing={2}
			sx={{
				maxWidth: 560,
			}}
		>
			<Typography variant="body2" color="text.secondary">
				Click a trigger button to play <code>playClickAnimationOnElement</code>{" "}
				centered on the target element.
			</Typography>

			<Paper
				variant="outlined"
				sx={{
					p: 2.5,
					borderRadius: 2,
				}}
			>
				<Stack spacing={2.5}>
					<Stack
						direction="row"
						spacing={2}
						sx={{
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<Button ref={primaryRef} variant="contained">
							Primary CTA
						</Button>
						<Button
							size="small"
							variant="text"
							disabled={playing}
							onClick={() => void trigger(primaryRef.current)}
						>
							Play click
						</Button>
					</Stack>

					<Stack
						direction="row"
						spacing={2}
						sx={{
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<Button ref={secondaryRef} variant="outlined">
							Secondary Action
						</Button>
						<Button
							size="small"
							variant="text"
							disabled={playing}
							onClick={() => void trigger(secondaryRef.current)}
						>
							Play click
						</Button>
					</Stack>

					<Stack
						direction="row"
						spacing={2}
						sx={{
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<TextField
							inputRef={inputRef}
							size="small"
							label="Email address"
							defaultValue="user@example.com"
						/>
						<Button
							size="small"
							variant="text"
							disabled={playing}
							onClick={() => void trigger(inputRef.current)}
						>
							Play click
						</Button>
					</Stack>
				</Stack>
			</Paper>
		</Stack>
	);
};

interface ScanDemoProps {
	width: number;
	color: string;
	duration: number;
	easing: string;
}

const ScanDemo = ({ width, color, duration, easing }: ScanDemoProps) => {
	const [playing, setPlaying] = useState(false);

	const trigger = async () => {
		if (playing) {
			return;
		}
		setPlaying(true);
		try {
			await playScanAnimationAdvance({
				width,
				color,
				duration,
				easing,
			});
		} finally {
			setPlaying(false);
		}
	};

	return (
		<Stack
			spacing={2}
			sx={{
				maxWidth: 560,
			}}
		>
			<Typography variant="body2" color="text.secondary">
				Plays the viewport-wide scanner sweep used when reading page content or
				capturing context. Adjust width, color, duration, and easing in
				Controls.
			</Typography>
			<Box>
				<Button
					size="small"
					variant="contained"
					disabled={playing}
					onClick={() => void trigger()}
				>
					{playing ? "Scanning…" : "Play scan animation"}
				</Button>
			</Box>
		</Stack>
	);
};

interface HumanHintDemoProps {
	humanMessage: string;
}

const HumanHintDemo = ({ humanMessage }: HumanHintDemoProps) => {
	const targetRef = useRef<HTMLButtonElement>(null);
	const [playing, setPlaying] = useState(false);

	useEffect(() => removeHumanHint, []);

	const trigger = async () => {
		if (!targetRef.current || playing) {
			return;
		}
		setPlaying(true);
		try {
			await showHumanHintOverlay({
				targetKey: "storybook-human-hint",
				humanMessage,
				anchor: {
					type: "element",
					element: targetRef.current,
				},
			});
		} finally {
			setPlaying(false);
		}
	};

	return (
		<Stack
			spacing={2.5}
			sx={{
				maxWidth: 560,
			}}
		>
			<Stack direction="row" spacing={1}>
				<Button
					size="small"
					variant="contained"
					disabled={playing}
					onClick={() => void trigger()}
				>
					Show human hint
				</Button>
				<Button size="small" variant="outlined" onClick={removeHumanHint}>
					Clear hint
				</Button>
			</Stack>

			<Paper
				variant="outlined"
				sx={{
					p: 4,
					display: "flex",
					justifyContent: "center",
					borderRadius: 2,
				}}
			>
				<Button ref={targetRef} variant="contained" color="secondary">
					Verify you are human
				</Button>
			</Paper>
		</Stack>
	);
};

const meta = {
	title: "ext-wxt/screens/ToolAnimations",
	component: ToolAnimationsPlayground,
	parameters: {
		layout: "padded",
	},
} satisfies Meta<typeof ToolAnimationsPlayground>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Interactive showcase of scan, click-on-element, human-hint, and full tool sequence animations. */
export const Playground: Story = {};

/** Click anywhere on the canvas (or press Play at center) to trigger `playClickAnimationAdvance`. */
export const ClickAtCoordinates: StoryObj<ClickCoordsDemoProps> = {
	args: {
		size: 60,
		color: "rgba(0, 255, 0, 0.8)",
		duration: 1600,
		easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
	},
	argTypes: {
		size: {
			control: {
				type: "range",
				min: 16,
				max: 120,
				step: 4,
			},
		},
		color: {
			control: "text",
		},
		duration: {
			control: {
				type: "range",
				min: 200,
				max: 3000,
				step: 100,
			},
		},
		easing: {
			control: "text",
		},
	},
	render: (args) => <ClickAtCoordinatesDemo {...args} />,
};

/** Plays `playClickAnimationOnElement` centered on each target element's bounding box. */
export const ClickOnElement: Story = {
	render: () => <ClickOnElementDemo />,
};

/** Plays `playScanAnimationAdvance` across the viewport with live Controls. */
export const Scan: StoryObj<ScanDemoProps> = {
	args: {
		width: 3,
		color: "rgba(0, 255, 0, 0.8)",
		duration: 1300,
		easing: "cubic-bezier(0.42, 0, 0.58, 1)",
	},
	argTypes: {
		width: {
			control: {
				type: "range",
				min: 1,
				max: 16,
				step: 1,
			},
		},
		color: {
			control: "text",
		},
		duration: {
			control: {
				type: "range",
				min: 300,
				max: 3000,
				step: 100,
			},
		},
		easing: {
			control: "text",
		},
	},
	render: (args) => <ScanDemo {...args} />,
};

/** Plays `showHumanHintOverlay` (pulse animation + highlight ring + dismissible callout). */
export const HumanHint: StoryObj<HumanHintDemoProps> = {
	args: {
		humanMessage: "Please complete this verification step to continue.",
	},
	argTypes: {
		humanMessage: {
			control: "text",
		},
	},
	render: (args) => <HumanHintDemo {...args} />,
};

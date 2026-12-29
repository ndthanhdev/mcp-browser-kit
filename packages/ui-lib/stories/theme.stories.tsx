import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { useTheme } from "@mui/material/styles";
import Typography, { type TypographyProps } from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Row, Section } from "./story-kit";

/**
 * How the brand tokens map onto the MUI theme. Raw token values live in the
 * `branding/*` stories; component renderings live in `ui-lib/Components/*`.
 */
const meta = {
	title: "ui-lib/Theme",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** MUI colour channels. Brand `danger` is MUI `error`; see `../src/theme.ts`. */
const channels = [
	"primary",
	"secondary",
	"info",
	"success",
	"warning",
	"error",
] as const;

const channelSlots = [
	"main",
	"light",
	"dark",
] as const;

const typographyVariants = [
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"subtitle1",
	"subtitle2",
	"body1",
	"body2",
	"button",
	"caption",
	"overline",
] as const satisfies readonly TypographyProps["variant"][];

const Mono = ({ children }: { children: string }) => (
	<Typography
		variant="caption"
		color="text.secondary"
		sx={{
			fontFamily: "monospace",
		}}
	>
		{children}
	</Typography>
);

/** Each channel's `main`/`light`/`dark`, with `contrastText` drawn on top. */
export const Palette: Story = {
	render: () => (
		<Stack spacing={2}>
			{channels.map((channel) => (
				<Section key={channel} title={channel}>
					<Row>
						{channelSlots.map((slot) => (
							<Stack key={slot} spacing={0.5}>
								<Box
									sx={{
										width: 120,
										height: 56,
										borderRadius: 1,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										bgcolor: `${channel}.${slot}`,
										color: `${channel}.contrastText`,
									}}
								>
									<Typography variant="body2">Aa</Typography>
								</Box>
								<Mono>{`${channel}.${slot}`}</Mono>
							</Stack>
						))}
					</Row>
				</Section>
			))}
		</Stack>
	),
};

const surfaces = [
	{
		name: "background.default",
		token: "background",
		bgcolor: "background.default",
	},
	{
		name: "background.paper",
		token: "surface",
		bgcolor: "background.paper",
	},
	{
		name: "brand.surfaceElevated",
		token: "surfaceElevated",
		bgcolor: "brand.surfaceElevated",
	},
];

/** The three surface levels, with the text, divider, link and focus-ring colours on each. */
export const Surfaces: Story = {
	render: () => (
		<Row>
			{surfaces.map(({ name, token, bgcolor }) => (
				<Stack
					key={name}
					spacing={1}
					sx={{
						width: 240,
						p: 2,
						borderRadius: 2,
						border: "1px solid",
						borderColor: "divider",
						bgcolor,
					}}
				>
					<Typography
						variant="subtitle2"
						sx={{
							fontFamily: "monospace",
						}}
					>
						{name}
					</Typography>
					<Mono>{`brand token: ${token}`}</Mono>
					<Box
						sx={{
							borderTop: "1px solid",
							borderColor: "divider",
						}}
					/>
					<Typography variant="body2">text.primary</Typography>
					<Typography variant="body2" color="text.secondary">
						text.secondary
					</Typography>
					<Typography
						variant="body2"
						sx={{
							color: "brand.link",
						}}
					>
						brand.link
					</Typography>
					<Typography
						variant="body2"
						sx={{
							alignSelf: "flex-start",
							px: 0.5,
							borderRadius: 0.5,
							outline: "2px solid",
							outlineColor: "brand.focusRing",
							outlineOffset: 2,
						}}
					>
						brand.focusRing
					</Typography>
				</Stack>
			))}
		</Row>
	),
};

export const TypeScale: Story = {
	render: () => (
		<Stack spacing={1}>
			{typographyVariants.map((variant) => (
				<Stack
					key={variant}
					direction="row"
					spacing={3}
					sx={{
						alignItems: "baseline",
					}}
				>
					<Box
						sx={{
							width: 80,
							flexShrink: 0,
						}}
					>
						<Mono>{variant}</Mono>
					</Box>
					<Typography variant={variant} noWrap>
						Control your browser from any MCP client
					</Typography>
				</Stack>
			))}
		</Stack>
	),
};

const spacingSteps = [
	0.5,
	1,
	1.5,
	2,
	3,
	4,
	6,
	8,
];

const radiusSteps = [
	0.5,
	1,
	2,
	3,
];

/** `theme.spacing` steps and multiples of `shape.borderRadius`. */
export const ShapeAndSpacing: Story = {
	render: () => {
		const theme = useTheme();
		return (
			<Stack spacing={3}>
				<Section title="Spacing">
					<Stack spacing={1}>
						{spacingSteps.map((step) => (
							<Stack
								key={step}
								direction="row"
								spacing={2}
								sx={{
									alignItems: "center",
								}}
							>
								<Box
									sx={{
										width: 120,
									}}
								>
									<Mono>{`spacing(${step}) = ${theme.spacing(step)}`}</Mono>
								</Box>
								<Box
									sx={{
										width: theme.spacing(step),
										height: 12,
										bgcolor: "primary.main",
									}}
								/>
							</Stack>
						))}
					</Stack>
				</Section>
				<Section title="Border radius">
					<Row>
						{radiusSteps.map((step) => (
							<Stack key={step} spacing={0.5}>
								<Box
									sx={{
										width: 72,
										height: 72,
										borderRadius: step,
										border: "2px solid",
										borderColor: "primary.main",
									}}
								/>
								<Mono>{`${step} × ${theme.shape.borderRadius}px`}</Mono>
							</Stack>
						))}
					</Row>
				</Section>
			</Stack>
		);
	},
};

/** Brand motion as mapped onto `theme.transitions`. */
export const Transitions: Story = {
	render: () => {
		const { duration, easing } = useTheme().transitions;
		return (
			<Stack spacing={3}>
				<Section title="Duration">
					<Stack spacing={0.5}>
						{Object.entries(duration).map(([name, ms]) => (
							<Mono key={name}>{`${name}: ${ms}ms`}</Mono>
						))}
					</Stack>
				</Section>
				<Section title="Easing">
					<Stack spacing={0.5}>
						{Object.entries(easing).map(([name, curve]) => (
							<Mono key={name}>{`${name}: ${curve}`}</Mono>
						))}
					</Stack>
				</Section>
			</Stack>
		);
	},
};

const sampleLines = Array.from(
	{
		length: 20,
	},
	(_, index) => `Scrollable item ${index + 1}`,
);

/** App-wide thin, auto-hiding scrollbars: hidden at rest, revealed on hover or scroll. */
export const Scrollbars: Story = {
	render: () => (
		<Row>
			<Section title="Vertical scroll">
				<Box
					sx={{
						width: 260,
						height: 200,
						overflowY: "auto",
						p: 1.5,
						border: 1,
						borderColor: "divider",
						borderRadius: 1,
						bgcolor: "background.paper",
					}}
				>
					<Stack spacing={1}>
						{sampleLines.map((line) => (
							<Typography key={line} variant="body2">
								{line}
							</Typography>
						))}
					</Stack>
				</Box>
			</Section>
			<Section title="Horizontal + vertical scroll">
				<Box
					sx={{
						width: 260,
						height: 200,
						overflow: "auto",
						p: 1.5,
						border: 1,
						borderColor: "divider",
						borderRadius: 1,
						bgcolor: "background.paper",
					}}
				>
					<Stack
						spacing={1}
						sx={{
							width: 480,
						}}
					>
						{sampleLines.map((line) => (
							<Typography key={line} variant="body2" noWrap>
								{`${line} — wide content to demonstrate horizontal auto-hiding scrollbar`}
							</Typography>
						))}
					</Stack>
				</Box>
			</Section>
		</Row>
	),
};

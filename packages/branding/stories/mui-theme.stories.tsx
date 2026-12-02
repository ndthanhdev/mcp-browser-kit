import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import IconButton from "@mui/material/IconButton";
import LinearProgress from "@mui/material/LinearProgress";
import Link from "@mui/material/Link";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography, { type TypographyProps } from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Section } from "./story-kit";

/**
 * MUI colour channels. Brand `danger` is MUI `error`; the mapping lives in
 * `apps/ext-wxt/theme/theme.ts`.
 */
const channels = [
	"primary",
	"secondary",
	"info",
	"success",
	"warning",
	"error",
] as const;

const buttonVariants = [
	"contained",
	"outlined",
	"text",
] as const;

const severities = [
	"success",
	"info",
	"warning",
	"error",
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

const Row = ({ children }: { children: ReactNode }) => (
	<Stack
		direction="row"
		useFlexGap
		sx={{
			flexWrap: "wrap",
			gap: 1.5,
			alignItems: "center",
		}}
	>
		{children}
	</Stack>
);

const meta = {
	title: "branding/MUI theme",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/** Every variant on every channel; contrast text is brand `textInverse`. */
export const Buttons: Story = {
	render: () => (
		<Stack spacing={3}>
			{buttonVariants.map((variant) => (
				<Section key={variant} title={variant}>
					<Row>
						{channels.map((color) => (
							<Button key={color} variant={variant} color={color}>
								{color}
							</Button>
						))}
						<Button variant={variant} disabled>
							disabled
						</Button>
					</Row>
				</Section>
			))}
		</Stack>
	),
};

export const Feedback: Story = {
	render: () => (
		<Stack
			spacing={3}
			sx={{
				maxWidth: 560,
			}}
		>
			<Section title="Alert">
				<Stack spacing={1}>
					{severities.map((severity) => (
						<Alert key={severity} severity={severity}>
							The model provider responded with a {severity} notice.
						</Alert>
					))}
				</Stack>
			</Section>
			<Section title="Chip">
				<Row>
					{channels.map((color) => (
						<Chip key={color} color={color} label={color} />
					))}
				</Row>
				<Row>
					{channels.map((color) => (
						<Chip key={color} color={color} variant="outlined" label={color} />
					))}
				</Row>
			</Section>
			<Section title="LinearProgress">
				<Stack spacing={1.5}>
					{channels.map((color) => (
						<LinearProgress key={color} color={color} />
					))}
				</Stack>
			</Section>
		</Stack>
	),
};

export const Inputs: Story = {
	render: () => (
		<Stack
			spacing={2.5}
			sx={{
				width: 360,
			}}
		>
			<TextField label="Connection name" defaultValue="OpenAI" />
			<TextField
				label="Base URL"
				placeholder="https://api.openai.com/v1"
				helperText="Any OpenAI-compatible endpoint."
			/>
			<TextField
				label="API key"
				defaultValue="not-a-key"
				error
				helperText="The provider rejected this key."
			/>
			<TextField select label="Model" defaultValue="gpt-5">
				<MenuItem value="gpt-5">gpt-5 · OpenAI</MenuItem>
				<MenuItem value="gpt-5-mini">gpt-5-mini · OpenAI</MenuItem>
				<MenuItem value="llama3.1">llama3.1 · Ollama</MenuItem>
			</TextField>
			<Row>
				<FormControlLabel
					control={<Checkbox defaultChecked />}
					label="Allow screenshots"
				/>
				<FormControlLabel
					control={<Switch defaultChecked />}
					label="Stream responses"
				/>
			</Row>
		</Stack>
	),
};

/**
 * The brand `focusRing` outline, forced on with `Mui-focusVisible` so it shows
 * without a keyboard. The second row is live: Tab through it.
 */
export const FocusRing: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Forced">
				<Row>
					<Button variant="contained" className="Mui-focusVisible">
						Send
					</Button>
					<Button variant="outlined" className="Mui-focusVisible">
						Cancel
					</Button>
					<IconButton aria-label="Close" className="Mui-focusVisible">
						×
					</IconButton>
					<Link href="#focus-ring" className="Mui-focusVisible">
						Open settings
					</Link>
				</Row>
			</Section>
			<Section title="Live">
				<Row>
					<Button variant="contained">Send</Button>
					<Button variant="outlined">Cancel</Button>
					<IconButton aria-label="Close">×</IconButton>
					<Link href="#focus-ring">Open settings</Link>
					<Box
						component="input"
						placeholder="Native input"
						sx={{
							px: 1,
							py: 0.75,
							font: "inherit",
							color: "text.primary",
							bgcolor: "background.paper",
							border: "1px solid",
							borderColor: "divider",
							borderRadius: 1,
						}}
					/>
				</Row>
			</Section>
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

/** The three surface levels, with the text, divider and link colours on each. */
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
					<Typography variant="caption" color="text.secondary">
						brand token: {token}
					</Typography>
					<Divider />
					<Typography variant="body2">Primary text</Typography>
					<Typography variant="body2" color="text.secondary">
						Secondary text
					</Typography>
					<Link
						href="#surfaces"
						variant="body2"
						sx={{
							color: "brand.link",
						}}
					>
						A brand link
					</Link>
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
					<Typography
						variant="caption"
						color="text.secondary"
						sx={{
							width: 80,
							flexShrink: 0,
							fontFamily: "monospace",
						}}
					>
						{variant}
					</Typography>
					<Typography variant={variant} noWrap>
						Control your browser from any MCP client
					</Typography>
				</Stack>
			))}
		</Stack>
	),
};

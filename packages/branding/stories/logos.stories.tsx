import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { colorSchemes } from "../src";

type Tone = keyof typeof colorSchemes;
type LogoKind = "icon" | "wordmark";
type LogoVariant = "color" | "mono";

/** Keyed by `../logos/<kind>-<tone>-<variant>.svg`. */
const logoUrls = import.meta.glob<string>("../logos/*.svg", {
	eager: true,
	query: "?url",
	import: "default",
});

const logoPath = (kind: LogoKind, tone: Tone, variant: LogoVariant) =>
	`../logos/${kind}-${tone}-${variant}.svg`;

const logos = Object.entries(logoUrls)
	.map(([path, url]) => {
		const file = path.slice(path.lastIndexOf("/") + 1, -".svg".length);
		const [kind, tone] = file.split("-");
		return {
			file,
			kind,
			tone,
			url,
		};
	})
	.sort((a, b) => a.file.localeCompare(b.file));

const tones = Object.keys(colorSchemes) as Tone[];

const defaultHeight: Record<LogoKind, number> = {
	icon: 48,
	wordmark: 40,
};

/**
 * Renders on the background the logo is drawn for: `light` artwork on the
 * light scheme's background, `dark` artwork on the dark one.
 */
const TonePanel = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
	<Box
		sx={{
			p: 3,
			borderRadius: 2,
			border: `1px solid ${colorSchemes[tone].border}`,
			bgcolor: colorSchemes[tone].background,
			color: colorSchemes[tone].textSecondary,
		}}
	>
		{children}
	</Box>
);

const Logo = ({
	kind,
	tone,
	variant,
	height,
}: {
	kind: LogoKind;
	tone: Tone;
	variant: LogoVariant;
	/** Rendered height in px; width follows the artwork's aspect ratio. */
	height: number;
}) => {
	const url = logoUrls[logoPath(kind, tone, variant)];
	return (
		<TonePanel tone={tone}>
			{url ? (
				<Box
					component="img"
					src={url}
					alt={`MCP Browser Kit ${kind}`}
					sx={{
						display: "block",
						height,
					}}
				/>
			) : (
				<Typography variant="body2">
					No artwork at {logoPath(kind, tone, variant)}
				</Typography>
			)}
		</TonePanel>
	);
};

const meta = {
	title: "branding/Logos",
	component: Logo,
	args: {
		kind: "icon",
		tone: "light",
		variant: "color",
		height: 96,
	},
	argTypes: {
		kind: {
			control: "inline-radio",
			options: [
				"icon",
				"wordmark",
			] satisfies LogoKind[],
		},
		tone: {
			control: "inline-radio",
			options: tones,
		},
		variant: {
			control: "inline-radio",
			options: [
				"color",
				"mono",
			] satisfies LogoVariant[],
		},
		height: {
			control: {
				type: "range",
				min: 16,
				max: 160,
				step: 4,
			},
		},
	},
} satisfies Meta<typeof Logo>;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * Every file in `packages/branding/logos`, each on the background it is drawn
 * for. Colour variants use the scheme's primary; mono ones its text colour.
 */
export const Overview: Story = {
	parameters: {
		layout: "padded",
		controls: {
			disable: true,
		},
	},
	render: () => (
		<Stack spacing={3}>
			{tones.map((tone) => (
				<TonePanel key={tone} tone={tone}>
					<Stack
						direction="row"
						useFlexGap
						sx={{
							flexWrap: "wrap",
							gap: 4,
							alignItems: "flex-end",
						}}
					>
						{logos
							.filter((logo) => logo.tone === tone)
							.map(({ file, kind, url }) => (
								<Stack key={file} spacing={1}>
									<Box
										component="img"
										src={url}
										alt={file}
										sx={{
											height:
												kind === "wordmark"
													? defaultHeight.wordmark
													: defaultHeight.icon,
										}}
									/>
									<Typography
										variant="caption"
										sx={{
											fontFamily: "monospace",
										}}
									>
										{file}.svg
									</Typography>
								</Stack>
							))}
					</Stack>
				</TonePanel>
			))}
		</Stack>
	),
};

export const Icon: Story = {};

export const Wordmark: Story = {
	args: {
		kind: "wordmark",
		height: 48,
	},
};

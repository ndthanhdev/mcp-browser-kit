import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { type BrandColorName, type BrandColors, colorSchemes } from "../src";
import primitiveTokens from "../tokens/color-primitive.tokens.json";
import { ContrastBadge, colorVar, Section, Swatch } from "./story-kit";

type SchemeName = keyof typeof colorSchemes;

const schemeNames = Object.keys(colorSchemes) as SchemeName[];

const tokenGroups: {
	title: string;
	tokens: BrandColorName[];
}[] = [
	{
		title: "Brand",
		tokens: [
			"primary",
			"secondary",
			"link",
			"focusRing",
		],
	},
	{
		title: "Feedback",
		tokens: [
			"success",
			"warning",
			"danger",
			"info",
		],
	},
	{
		title: "Surfaces",
		tokens: [
			"background",
			"surface",
			"surfaceElevated",
			"border",
		],
	},
	{
		title: "Text",
		tokens: [
			"textPrimary",
			"textSecondary",
			"textInverse",
		],
	},
];

const groupedTokens = new Set(tokenGroups.flatMap(({ tokens }) => tokens));
const ungroupedTokens = (
	Object.keys(colorSchemes.light) as BrandColorName[]
).filter((name) => !groupedTokens.has(name));

/** New tokens show up under "Other" until they are given a group above. */
const semanticGroups =
	ungroupedTokens.length > 0
		? [
				...tokenGroups,
				{
					title: "Other",
					tokens: ungroupedTokens,
				},
			]
		: tokenGroups;

const contrastPairs: [
	foreground: BrandColorName,
	background: BrandColorName,
][] = [
	[
		"textPrimary",
		"background",
	],
	[
		"textPrimary",
		"surface",
	],
	[
		"textPrimary",
		"surfaceElevated",
	],
	[
		"textSecondary",
		"background",
	],
	[
		"textSecondary",
		"surface",
	],
	[
		"textSecondary",
		"surfaceElevated",
	],
	[
		"link",
		"background",
	],
	[
		"textInverse",
		"primary",
	],
	[
		"textInverse",
		"secondary",
	],
	[
		"textInverse",
		"success",
	],
	[
		"textInverse",
		"warning",
	],
	[
		"textInverse",
		"danger",
	],
	[
		"textInverse",
		"info",
	],
];

interface PrimitiveColor {
	$value: {
		hex: string;
	};
}

const isPrimitiveScale = (
	value: unknown,
): value is Record<string, PrimitiveColor> =>
	typeof value === "object" && value !== null;

const primitiveScales = Object.entries(primitiveTokens.color).flatMap(
	([name, scale]) =>
		!name.startsWith("$") && isPrimitiveScale(scale)
			? [
					{
						name,
						steps: Object.entries(scale).map(([step, color]) => ({
							step,
							hex: color.$value.hex,
						})),
					},
				]
			: [],
);

/** Renders its children on a scheme's own background, whatever the toolbar says. */
const SchemePanel = ({
	scheme,
	children,
}: {
	scheme: SchemeName;
	children: ReactNode;
}) => {
	const tokens: BrandColors = colorSchemes[scheme];
	return (
		<Stack
			spacing={3}
			sx={{
				flex: 1,
				minWidth: 320,
				p: 3,
				borderRadius: 2,
				border: `1px solid ${tokens.border}`,
				bgcolor: tokens.background,
				color: tokens.textPrimary,
			}}
		>
			<Typography
				variant="overline"
				sx={{
					color: tokens.textSecondary,
				}}
			>
				{scheme}
			</Typography>
			{children}
		</Stack>
	);
};

const meta = {
	title: "branding/Colors",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

/**
 * The semantic colours every surface is built from, light and dark side by
 * side. Each swatch lists its resolved value and the `tokens.css` custom
 * property that carries it.
 */
export const SemanticTokens: Story = {
	render: () => (
		<Stack
			direction="row"
			spacing={3}
			useFlexGap
			sx={{
				flexWrap: "wrap",
			}}
		>
			{schemeNames.map((scheme) => (
				<SchemePanel key={scheme} scheme={scheme}>
					{semanticGroups.map(({ title, tokens }) => (
						<Section key={title} title={title}>
							<Stack
								direction="row"
								spacing={2}
								useFlexGap
								sx={{
									flexWrap: "wrap",
								}}
							>
								{tokens.map((name) => (
									<Swatch
										key={name}
										name={name}
										value={colorSchemes[scheme][name]}
										borderColor={colorSchemes[scheme].border}
										caption={
											<>
												{colorSchemes[scheme][name]}
												<br />
												{colorVar(name)}
											</>
										}
									/>
								))}
							</Stack>
						</Section>
					))}
				</SchemePanel>
			))}
		</Stack>
	),
};

/** The raw scales the semantic tokens alias into. Not for direct use in UI. */
export const Primitives: Story = {
	render: () => (
		<Stack spacing={3}>
			{primitiveScales.map(({ name, steps }) => (
				<Section key={name} title={name}>
					<Stack
						direction="row"
						useFlexGap
						sx={{
							flexWrap: "wrap",
							gap: 1,
						}}
					>
						{steps.map(({ step, hex }) => (
							<Stack
								key={step}
								spacing={0.5}
								sx={{
									width: 88,
								}}
							>
								<Box
									sx={{
										height: 48,
										borderRadius: 1,
										border: "1px solid",
										borderColor: "divider",
										bgcolor: hex,
									}}
								/>
								<Typography
									variant="caption"
									sx={{
										fontFamily: "monospace",
										lineHeight: 1.3,
									}}
								>
									{step}
									<br />
									{hex}
								</Typography>
							</Stack>
						))}
					</Stack>
				</Section>
			))}
		</Stack>
	),
};

/**
 * WCAG 2.x contrast for the text/surface pairs the UI actually uses. Body text
 * needs AA (4.5:1); "AA large" (3:1) is only acceptable for large or bold text.
 */
export const Contrast: Story = {
	render: () => (
		<Stack
			direction="row"
			spacing={3}
			useFlexGap
			sx={{
				flexWrap: "wrap",
			}}
		>
			{schemeNames.map((scheme) => {
				const tokens = colorSchemes[scheme];
				return (
					<SchemePanel key={scheme} scheme={scheme}>
						<Stack spacing={1}>
							{contrastPairs.map(([foreground, background]) => (
								<Stack
									key={`${foreground}-${background}`}
									direction="row"
									spacing={2}
									sx={{
										alignItems: "center",
									}}
								>
									<Box
										sx={{
											flex: 1,
											px: 1.5,
											py: 1,
											borderRadius: 1,
											border: `1px solid ${tokens.border}`,
											bgcolor: tokens[background],
											color: tokens[foreground],
										}}
									>
										<Typography variant="body2">
											{foreground} on {background}
										</Typography>
									</Box>
									<ContrastBadge
										foreground={tokens[foreground]}
										background={tokens[background]}
									/>
								</Stack>
							))}
						</Stack>
					</SchemePanel>
				);
			})}
		</Stack>
	),
};

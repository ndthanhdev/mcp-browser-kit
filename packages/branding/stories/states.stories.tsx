import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
	type BrandColorName,
	colorSchemes,
	type OpacityStateName,
	opacity,
} from "../src";
import { colorVar, Section } from "./story-kit";
import "../src/generated/tokens.css";
import "../src/generated/states.css";

const colorNames = Object.keys(colorSchemes.light) as BrandColorName[];

const states = Object.entries(opacity.state) as [
	OpacityStateName,
	number,
][];

const percent = (alpha: number) => `${Math.round(alpha * 100)}%`;

const cellSx = {
	height: 40,
	borderRadius: 1,
	border: "1px solid",
	borderColor: "divider",
} as const;

const StateGrid = () => (
	<Box
		sx={{
			display: "grid",
			gridTemplateColumns: `160px repeat(${states.length + 1}, minmax(96px, 1fr))`,
			gap: 1,
			alignItems: "center",
		}}
	>
		<Box />
		<Typography variant="caption">base</Typography>
		{states.map(([state, alpha]) => (
			<Typography key={state} variant="caption">
				{state} · {percent(alpha)}
			</Typography>
		))}
		{colorNames.map((name) => [
			<Typography
				key={`${name}-label`}
				variant="body2"
				sx={{
					fontFamily: "monospace",
				}}
			>
				{name}
			</Typography>,
			<Box
				key={`${name}-base`}
				sx={{
					...cellSx,
					bgcolor: `var(${colorVar(name)})`,
				}}
			/>,
			...states.map(([state]) => (
				<Box
					key={`${name}-${state}`}
					title={colorVar(name, state)}
					sx={{
						...cellSx,
						bgcolor: `var(${colorVar(name, state)})`,
					}}
				/>
			)),
		])}
	</Box>
);

const interactiveColors = [
	"primary",
	"secondary",
	"success",
	"warning",
	"danger",
	"info",
] as const satisfies readonly BrandColorName[];

const options = [
	"Compare laptop prices",
	"Fill in the newsletter form",
	"Summarise the release notes",
];

const InteractiveStates = ({
	color,
}: {
	color: (typeof interactiveColors)[number];
}) => {
	const [selected, setSelected] = useState(options[0]);
	const stateVar = (state?: OpacityStateName) =>
		`var(${colorVar(color, state)})`;

	return (
		<Stack
			spacing={4}
			sx={{
				width: 420,
			}}
		>
			<Section
				title="List rows"
				description="Hover a row, click to select it, or Tab in to see the focus-visible fill."
			>
				<Stack
					role="listbox"
					sx={{
						border: "1px solid",
						borderColor: "divider",
						borderRadius: 1,
						overflow: "hidden",
					}}
				>
					{options.map((option) => (
						<Box
							key={option}
							role="option"
							tabIndex={0}
							aria-selected={option === selected}
							onClick={() => setSelected(option)}
							onKeyDown={(event) => {
								if (event.key === "Enter" || event.key === " ") {
									event.preventDefault();
									setSelected(option);
								}
							}}
							sx={{
								px: 2,
								py: 1.25,
								cursor: "pointer",
								outline: "none",
								transition: "background-color var(--motion-feedback)",
								"&:hover": {
									bgcolor: stateVar("hover"),
								},
								'&[aria-selected="true"]': {
									bgcolor: stateVar("selected"),
									color: stateVar(),
									fontWeight: 600,
								},
								"&:focus-visible": {
									bgcolor: stateVar("focusVisible"),
								},
							}}
						>
							<Typography
								variant="body2"
								sx={{
									fontWeight: "inherit",
								}}
							>
								{option}
							</Typography>
						</Box>
					))}
				</Stack>
			</Section>
			<Section
				title="Outlined control"
				description="Resting border uses outlinedBorder; hover adds the hover fill."
			>
				<Box
					component="button"
					type="button"
					sx={{
						alignSelf: "flex-start",
						px: 2,
						py: 1,
						font: "inherit",
						color: stateVar(),
						bgcolor: "transparent",
						border: "1px solid",
						borderColor: stateVar("outlinedBorder"),
						borderRadius: 1,
						cursor: "pointer",
						transition:
							"background-color var(--motion-feedback), border-color var(--motion-feedback)",
						"&:hover": {
							bgcolor: stateVar("hover"),
							borderColor: stateVar(),
						},
					}}
				>
					Outlined action
				</Box>
			</Section>
		</Stack>
	);
};

const meta = {
	title: "branding/States",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

/**
 * Every brand colour with each `opacity.state` alpha applied, read from the
 * generated `states.css` (`--color-<name>-<state>`). Follows the Scheme toolbar.
 */
export const StateMatrix: StoryObj<typeof meta> = {
	render: () => <StateGrid />,
};

/** The state colours driving real hover, selection and focus. */
export const Interactive: StoryObj<typeof InteractiveStates> = {
	args: {
		color: "primary",
	},
	argTypes: {
		color: {
			control: "select",
			options: interactiveColors,
		},
	},
	render: (args) => <InteractiveStates {...args} />,
};

import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import { getContrastRatio } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import { kebabCase } from "change-case";
import type { ReactNode } from "react";

/** The custom property tokens.css / states.css declare for a brand colour. */
export const colorVar = (name: string, state?: string) =>
	`--color-${kebabCase(name)}${state ? `-${kebabCase(state)}` : ""}`;

const contrastLevel = (ratio: number) => {
	if (ratio >= 7) {
		return {
			label: "AAA",
			color: "success",
		} as const;
	}
	if (ratio >= 4.5) {
		return {
			label: "AA",
			color: "success",
		} as const;
	}
	if (ratio >= 3) {
		return {
			label: "AA large",
			color: "warning",
		} as const;
	}
	return {
		label: "Fail",
		color: "error",
	} as const;
};

export const ContrastBadge = ({
	foreground,
	background,
}: {
	foreground: string;
	background: string;
}) => {
	const ratio = getContrastRatio(foreground, background);
	const { label, color } = contrastLevel(ratio);
	return (
		<Chip
			size="small"
			color={color}
			label={`${ratio.toFixed(2)}:1 · ${label}`}
		/>
	);
};

export const Swatch = ({
	name,
	value,
	caption,
	borderColor = "divider",
}: {
	name: string;
	/** Any CSS colour, including `var(--…)`. */
	value: string;
	caption?: ReactNode;
	borderColor?: string;
}) => (
	<Stack
		spacing={0.75}
		sx={{
			width: 140,
		}}
	>
		<Box
			sx={{
				height: 56,
				borderRadius: 1,
				border: "1px solid",
				borderColor,
				background: value,
			}}
		/>
		<Box>
			<Typography
				variant="body2"
				sx={{
					fontWeight: 600,
				}}
			>
				{name}
			</Typography>
			{caption && (
				<Typography
					variant="caption"
					component="div"
					sx={{
						fontFamily: "monospace",
						opacity: 0.75,
					}}
				>
					{caption}
				</Typography>
			)}
		</Box>
	</Stack>
);

export const Section = ({
	title,
	description,
	children,
}: {
	title: string;
	description?: ReactNode;
	children: ReactNode;
}) => (
	<Stack component="section" spacing={1.5}>
		<Box>
			<Typography variant="h6">{title}</Typography>
			{description && (
				<Typography
					variant="body2"
					sx={{
						opacity: 0.75,
					}}
				>
					{description}
				</Typography>
			)}
		</Box>
		{children}
	</Stack>
);

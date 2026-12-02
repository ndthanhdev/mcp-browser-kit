import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReactNode } from "react";

/** `surfaceElevated` -> `surface-elevated`, the casing tokens.css uses. */
export const kebabCase = (name: string) =>
	name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** The custom property tokens.css / states.css declare for a brand colour. */
export const colorVar = (name: string, state?: string) =>
	`--color-${kebabCase(name)}${state ? `-${kebabCase(state)}` : ""}`;

const parseHex = (hex: string) => {
	const digits = hex.replace("#", "");
	const full =
		digits.length === 3
			? [
					...digits,
				]
					.map((digit) => digit + digit)
					.join("")
			: digits;
	return [
		0,
		2,
		4,
	].map((offset) => Number.parseInt(full.slice(offset, offset + 2), 16));
};

const linearChannel = (value: number) => {
	const channel = value / 255;
	return channel <= 0.04045
		? channel / 12.92
		: ((channel + 0.055) / 1.055) ** 2.4;
};

const relativeLuminance = (hex: string) => {
	const [r = 0, g = 0, b = 0] = parseHex(hex).map(linearChannel);
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2.x contrast ratio between two `#rgb` / `#rrggbb` colours, 1–21. */
export const contrastRatio = (foreground: string, background: string) => {
	const [lighter, darker] = [
		relativeLuminance(foreground),
		relativeLuminance(background),
	].sort((a, b) => b - a) as [
		number,
		number,
	];
	return (lighter + 0.05) / (darker + 0.05);
};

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
	const ratio = contrastRatio(foreground, background);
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

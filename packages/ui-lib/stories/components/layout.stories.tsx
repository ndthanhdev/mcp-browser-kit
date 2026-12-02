import InfoIcon from "@mui/icons-material/Info";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import ImageListItemBar from "@mui/material/ImageListItemBar";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Layout",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const Cell = ({ children }: { children: ReactNode }) => (
	<Paper
		variant="outlined"
		sx={{
			p: 1.5,
			textAlign: "center",
		}}
	>
		{children}
	</Paper>
);

const tiles = [
	"primary",
	"secondary",
	"info",
	"success",
	"warning",
	"error",
] as const;

/**
 * Box, Container, Grid, Stack and ImageList. The Pigment CSS variants
 * (PigmentContainer, PigmentGrid, PigmentStack) need the Pigment CSS engine
 * and are not used with this Emotion-based theme.
 */
export const Layouts: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Box">
				<Box
					sx={{
						p: 2,
						border: "1px dashed",
						borderColor: "divider",
						borderRadius: 1,
					}}
				>
					A Box with `sx` spacing, border and radius.
				</Box>
			</Section>
			<Section title="Container">
				<Container
					maxWidth="sm"
					sx={{
						bgcolor: "action.hover",
						py: 2,
					}}
				>
					Container, maxWidth="sm"
				</Container>
			</Section>
			<Section title="Grid">
				<Grid container spacing={2}>
					<Grid
						size={{
							xs: 12,
							md: 8,
						}}
					>
						<Cell>xs=12 md=8</Cell>
					</Grid>
					<Grid
						size={{
							xs: 6,
							md: 4,
						}}
					>
						<Cell>xs=6 md=4</Cell>
					</Grid>
					<Grid
						size={{
							xs: 6,
							md: 4,
						}}
					>
						<Cell>xs=6 md=4</Cell>
					</Grid>
					<Grid size="grow">
						<Cell>grow</Cell>
					</Grid>
				</Grid>
			</Section>
			<Section title="Stack">
				<Stack direction="row" spacing={2}>
					<Cell>One</Cell>
					<Cell>Two</Cell>
					<Cell>Three</Cell>
				</Stack>
			</Section>
			<Section title="ImageList · ImageListItem · ImageListItemBar">
				<ImageList
					cols={3}
					rowHeight={120}
					sx={{
						width: 480,
					}}
				>
					{tiles.map((color) => (
						<ImageListItem key={color}>
							<Box
								role="img"
								aria-label={`${color} tile`}
								sx={{
									height: "100%",
									bgcolor: `${color}.main`,
								}}
							/>
							<ImageListItemBar
								title={color}
								actionIcon={
									<IconButton
										aria-label={`About ${color}`}
										sx={{
											color: "common.white",
										}}
									>
										<InfoIcon />
									</IconButton>
								}
							/>
						</ImageListItem>
					))}
				</ImageList>
			</Section>
		</Stack>
	),
};

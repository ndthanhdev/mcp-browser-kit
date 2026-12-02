import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MenuIcon from "@mui/icons-material/Menu";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Accordion from "@mui/material/Accordion";
import AccordionActions from "@mui/material/AccordionActions";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardActionArea from "@mui/material/CardActionArea";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import CardHeader from "@mui/material/CardHeader";
import CardMedia from "@mui/material/CardMedia";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Row, Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Surfaces",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Accordions: Story = {
	render: () => (
		<Box
			sx={{
				maxWidth: 560,
			}}
		>
			<Accordion defaultExpanded>
				<AccordionSummary
					expandIcon={<ExpandMoreIcon />}
					aria-controls="accordion-1-content"
					id="accordion-1-header"
				>
					<Typography component="span">AccordionSummary (expanded)</Typography>
				</AccordionSummary>
				<AccordionDetails>
					AccordionDetails hold the body; AccordionActions sit below it.
				</AccordionDetails>
				<AccordionActions>
					<Button>Cancel</Button>
					<Button>Agree</Button>
				</AccordionActions>
			</Accordion>
			<Accordion>
				<AccordionSummary
					expandIcon={<ExpandMoreIcon />}
					aria-controls="accordion-2-content"
					id="accordion-2-header"
				>
					<Typography component="span">Collapsed</Typography>
				</AccordionSummary>
				<AccordionDetails>Hidden until expanded.</AccordionDetails>
			</Accordion>
			<Accordion disabled>
				<AccordionSummary
					expandIcon={<ExpandMoreIcon />}
					aria-controls="accordion-3-content"
					id="accordion-3-header"
				>
					<Typography component="span">Disabled</Typography>
				</AccordionSummary>
			</Accordion>
		</Box>
	),
};

export const AppBars: Story = {
	render: () => (
		<Stack spacing={2}>
			{(
				[
					"default",
					"primary",
					"transparent",
				] as const
			).map((color) => (
				<AppBar key={color} position="static" color={color}>
					<Toolbar>
						<IconButton edge="start" color="inherit" aria-label="Menu">
							<MenuIcon />
						</IconButton>
						<Typography
							variant="h6"
							sx={{
								flexGrow: 1,
							}}
						>
							AppBar · {color}
						</Typography>
						<Button color="inherit">Login</Button>
					</Toolbar>
				</AppBar>
			))}
		</Stack>
	),
};

/** Card, CardHeader, CardMedia, CardContent, CardActions and CardActionArea. */
export const Cards: Story = {
	render: () => (
		<Row>
			<Card
				sx={{
					width: 300,
				}}
			>
				<CardHeader
					avatar={<Avatar>M</Avatar>}
					action={
						<IconButton aria-label="Settings">
							<MoreVertIcon />
						</IconButton>
					}
					title="CardHeader"
					subheader="With avatar and action"
				/>
				<CardMedia
					component="div"
					role="img"
					aria-label="Brand gradient"
					sx={{
						height: 120,
						background: (theme) => {
							const { palette } = theme.vars ?? theme;
							return `linear-gradient(135deg, ${palette.primary.main}, ${palette.secondary.main})`;
						},
					}}
				/>
				<CardContent>
					<Typography variant="body2" color="text.secondary">
						CardMedia above, CardContent here, CardActions below.
					</Typography>
				</CardContent>
				<CardActions>
					<Button size="small">Share</Button>
					<Button size="small">Learn more</Button>
				</CardActions>
			</Card>
			<Card
				variant="outlined"
				sx={{
					width: 300,
				}}
			>
				<CardActionArea>
					<CardContent>
						<Typography variant="h6">CardActionArea</Typography>
						<Typography variant="body2" color="text.secondary">
							An outlined card that is clickable as a whole.
						</Typography>
					</CardContent>
				</CardActionArea>
			</Card>
		</Row>
	),
};

export const Papers: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Elevation">
				<Row>
					{[
						0,
						1,
						2,
						4,
						8,
						16,
						24,
					].map((elevation) => (
						<Paper
							key={elevation}
							elevation={elevation}
							sx={{
								width: 96,
								height: 64,
								display: "grid",
								placeItems: "center",
							}}
						>
							{elevation}
						</Paper>
					))}
				</Row>
			</Section>
			<Section title="Variants">
				<Row>
					<Paper
						variant="outlined"
						sx={{
							p: 2,
						}}
					>
						outlined
					</Paper>
					<Paper
						square
						sx={{
							p: 2,
						}}
					>
						square
					</Paper>
				</Row>
			</Section>
		</Stack>
	),
};

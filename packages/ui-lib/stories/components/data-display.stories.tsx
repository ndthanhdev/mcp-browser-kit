import FolderIcon from "@mui/icons-material/Folder";
import MailIcon from "@mui/icons-material/Mail";
import StarIcon from "@mui/icons-material/Star";
import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemSecondaryAction from "@mui/material/ListItemSecondaryAction";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import SvgIcon from "@mui/material/SvgIcon";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableFooter from "@mui/material/TableFooter";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import TableSortLabel from "@mui/material/TableSortLabel";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Row, Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Data display",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Basics: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Avatar · AvatarGroup">
				<Row>
					<Avatar>MB</Avatar>
					<Avatar
						sx={{
							bgcolor: "primary.main",
						}}
					>
						<FolderIcon />
					</Avatar>
					<Avatar variant="rounded">R</Avatar>
					<AvatarGroup max={4}>
						<Avatar>A</Avatar>
						<Avatar>B</Avatar>
						<Avatar>C</Avatar>
						<Avatar>D</Avatar>
						<Avatar>E</Avatar>
					</AvatarGroup>
				</Row>
			</Section>
			<Section title="Badge">
				<Row>
					<Badge badgeContent={4} color="primary">
						<MailIcon />
					</Badge>
					<Badge badgeContent={120} max={99} color="error">
						<MailIcon />
					</Badge>
					<Badge variant="dot" color="success">
						<MailIcon />
					</Badge>
				</Row>
			</Section>
			<Section title="Chip">
				<Row>
					<Chip label="Filled" />
					<Chip label="Outlined" variant="outlined" />
					<Chip label="Clickable" onClick={() => undefined} />
					<Chip label="Deletable" onDelete={() => undefined} />
					<Chip avatar={<Avatar>M</Avatar>} label="With avatar" />
					<Chip size="small" label="Small" color="primary" />
				</Row>
			</Section>
			<Section title="Divider">
				<Stack
					direction="row"
					spacing={2}
					divider={<Divider orientation="vertical" flexItem />}
				>
					<Typography>Left</Typography>
					<Typography>Middle</Typography>
					<Typography>Right</Typography>
				</Stack>
				<Divider>Text in a divider</Divider>
			</Section>
			<Section
				title="SvgIcon · Icon"
				description="SvgIcon wraps any path; Icon renders a ligature font (not loaded here, so it shows its name)."
			>
				<Row>
					<SvgIcon color="primary">
						<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
					</SvgIcon>
					<StarIcon color="warning" />
					<Icon>star</Icon>
				</Row>
			</Section>
			<Section title="Tooltip">
				<Row>
					<Tooltip title="Plain tooltip">
						<Button>Hover me</Button>
					</Tooltip>
					<Tooltip title="With an arrow" arrow placement="top">
						<Button>Arrow</Button>
					</Tooltip>
					<Tooltip title="Always visible" open placement="right">
						<Button>Open</Button>
					</Tooltip>
				</Row>
			</Section>
			<Section title="Typography">
				<Typography variant="h5">Heading</Typography>
				<Typography>
					Body text with{" "}
					<Typography component="span" color="primary">
						a coloured span
					</Typography>
					.
				</Typography>
			</Section>
		</Stack>
	),
};

export const Lists: Story = {
	render: () => (
		<Paper
			sx={{
				width: 360,
			}}
		>
			<List
				subheader={<ListSubheader>ListSubheader</ListSubheader>}
				aria-label="Sessions"
			>
				<ListItem>
					<ListItemAvatar>
						<Avatar>
							<FolderIcon />
						</Avatar>
					</ListItemAvatar>
					<ListItemText primary="ListItemAvatar" secondary="Secondary text" />
				</ListItem>
				<ListItemButton selected>
					<ListItemIcon>
						<MailIcon />
					</ListItemIcon>
					<ListItemText primary="ListItemButton (selected)" />
				</ListItemButton>
				<ListItemButton>
					<ListItemIcon>
						<StarIcon />
					</ListItemIcon>
					<ListItemText primary="ListItemButton" />
				</ListItemButton>
				<ListItem
					secondaryAction={
						<IconButton edge="end" aria-label="Star">
							<StarIcon />
						</IconButton>
					}
				>
					<ListItemText primary="With secondaryAction" />
				</ListItem>
				<ListItem>
					<ListItemText primary="With ListItemSecondaryAction" />
					<ListItemSecondaryAction>
						<Chip size="small" label="new" />
					</ListItemSecondaryAction>
				</ListItem>
			</List>
		</Paper>
	),
};

const rows = [
	{
		tool: "navigate",
		calls: 42,
		avgMs: 310,
	},
	{
		tool: "click",
		calls: 128,
		avgMs: 45,
	},
	{
		tool: "screenshot",
		calls: 17,
		avgMs: 820,
	},
];

const TableDemo = () => {
	const [descending, setDescending] = useState(true);
	const sorted = [
		...rows,
	].sort((a, b) => (descending ? b.calls - a.calls : a.calls - b.calls));
	return (
		<TableContainer
			component={Paper}
			sx={{
				maxWidth: 560,
			}}
		>
			<Table size="small" aria-label="Tool calls">
				<TableHead>
					<TableRow>
						<TableCell>Tool</TableCell>
						<TableCell
							align="right"
							sortDirection={descending ? "desc" : "asc"}
						>
							<TableSortLabel
								active
								direction={descending ? "desc" : "asc"}
								onClick={() => setDescending(!descending)}
							>
								Calls
							</TableSortLabel>
						</TableCell>
						<TableCell align="right">Avg (ms)</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{sorted.map((row) => (
						<TableRow key={row.tool} hover>
							<TableCell>{row.tool}</TableCell>
							<TableCell align="right">{row.calls}</TableCell>
							<TableCell align="right">{row.avgMs}</TableCell>
						</TableRow>
					))}
				</TableBody>
				<TableFooter>
					<TableRow>
						<TablePagination
							count={rows.length}
							page={0}
							rowsPerPage={5}
							rowsPerPageOptions={[
								5,
							]}
							onPageChange={() => undefined}
						/>
					</TableRow>
				</TableFooter>
			</Table>
		</TableContainer>
	);
};

/**
 * Table, TableContainer, TableHead, TableBody, TableFooter, TableRow,
 * TableCell, TableSortLabel and TablePagination.
 */
export const Tables: Story = {
	render: () => (
		<Box>
			<TableDemo />
		</Box>
	),
};

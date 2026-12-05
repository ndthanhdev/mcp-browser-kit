import FavoriteIcon from "@mui/icons-material/Favorite";
import FileCopyIcon from "@mui/icons-material/FileCopyOutlined";
import HistoryIcon from "@mui/icons-material/History";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import SaveIcon from "@mui/icons-material/Save";
import ShareIcon from "@mui/icons-material/Share";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import Box from "@mui/material/Box";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import Link from "@mui/material/Link";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import MenuList from "@mui/material/MenuList";
import MobileStepper from "@mui/material/MobileStepper";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import Paper from "@mui/material/Paper";
import SpeedDial from "@mui/material/SpeedDial";
import SpeedDialAction from "@mui/material/SpeedDialAction";
import SpeedDialIcon from "@mui/material/SpeedDialIcon";
import Stack from "@mui/material/Stack";
import Step from "@mui/material/Step";
import StepButton from "@mui/material/StepButton";
import StepConnector from "@mui/material/StepConnector";
import StepContent from "@mui/material/StepContent";
import StepIcon from "@mui/material/StepIcon";
import StepLabel from "@mui/material/StepLabel";
import Stepper from "@mui/material/Stepper";
import SwipeableDrawer from "@mui/material/SwipeableDrawer";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type MouseEvent, useState } from "react";
import { Row, Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Navigation",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const steps = [
	"Choose provider",
	"Add API key",
	"Pick model",
];

const TabsDemo = () => {
	const [tab, setTab] = useState(0);
	const [scrollTab, setScrollTab] = useState(0);
	return (
		<Stack spacing={2}>
			<Tabs
				value={tab}
				onChange={(_, value: number) => setTab(value)}
				aria-label="Settings sections"
			>
				<Tab label="General" />
				<Tab label="Providers" />
				<Tab label="Disabled" disabled />
			</Tabs>
			<Box
				sx={{
					maxWidth: 320,
				}}
			>
				<Tabs
					value={scrollTab}
					onChange={(_, value: number) => setScrollTab(value)}
					variant="scrollable"
					scrollButtons
					allowScrollButtonsMobile
					aria-label="Scrollable tabs (with TabScrollButton)"
				>
					{Array.from(
						{
							length: 8,
						},
						(_, index) => (
							// biome-ignore lint/suspicious/noArrayIndexKey: static demo list
							<Tab key={index} label={`Tab ${index + 1}`} />
						),
					)}
				</Tabs>
			</Box>
		</Stack>
	);
};

const BottomNavigationDemo = () => {
	const [value, setValue] = useState(0);
	return (
		<Paper
			sx={{
				width: 360,
			}}
			elevation={3}
		>
			<BottomNavigation
				showLabels
				value={value}
				onChange={(_, next: number) => setValue(next)}
			>
				<BottomNavigationAction label="Recents" icon={<HistoryIcon />} />
				<BottomNavigationAction label="Favorites" icon={<FavoriteIcon />} />
				<BottomNavigationAction label="Nearby" icon={<LocationOnIcon />} />
			</BottomNavigation>
		</Paper>
	);
};

export const Basics: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Tabs · Tab · TabScrollButton">
				<TabsDemo />
			</Section>
			<Section title="Breadcrumbs · Link">
				<Breadcrumbs aria-label="Breadcrumb">
					<Link underline="hover" color="inherit" href="#home">
						Home
					</Link>
					<Link underline="hover" color="inherit" href="#settings">
						Settings
					</Link>
					<Typography color="text.primary">Providers</Typography>
				</Breadcrumbs>
				<Row>
					<Link href="#link">Default link</Link>
					<Link href="#link" underline="none">
						No underline
					</Link>
					<Link component="button" variant="body2">
						Button link
					</Link>
				</Row>
			</Section>
			<Section title="Pagination · PaginationItem">
				<Pagination count={10} color="primary" />
				<Pagination
					count={10}
					variant="outlined"
					shape="rounded"
					renderItem={(item) => <PaginationItem {...item} />}
				/>
			</Section>
			<Section title="BottomNavigation · BottomNavigationAction">
				<BottomNavigationDemo />
			</Section>
		</Stack>
	),
};

const MenuDemo = () => {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	return (
		<Row>
			<Button
				variant="outlined"
				aria-controls={anchor ? "demo-menu" : undefined}
				aria-haspopup="true"
				aria-expanded={anchor ? "true" : undefined}
				onClick={(event: MouseEvent<HTMLElement>) =>
					setAnchor(event.currentTarget)
				}
			>
				Open menu
			</Button>
			<Menu
				id="demo-menu"
				anchorEl={anchor}
				open={Boolean(anchor)}
				onClose={() => setAnchor(null)}
			>
				<MenuItem onClick={() => setAnchor(null)}>Rename</MenuItem>
				<MenuItem onClick={() => setAnchor(null)}>Duplicate</MenuItem>
				<MenuItem onClick={() => setAnchor(null)}>Delete</MenuItem>
			</Menu>
			<Paper>
				<MenuList dense>
					<MenuItem>MenuList (inline)</MenuItem>
					<MenuItem selected>Selected</MenuItem>
					<MenuItem disabled>Disabled</MenuItem>
				</MenuList>
			</Paper>
		</Row>
	);
};

const DrawersDemo = () => {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [swipeableOpen, setSwipeableOpen] = useState(false);
	const content = (close: () => void) => (
		<List
			sx={{
				width: 240,
			}}
		>
			{[
				"Sessions",
				"Providers",
				"Settings",
			].map((label) => (
				<ListItemButton key={label} onClick={close}>
					<ListItemText primary={label} />
				</ListItemButton>
			))}
		</List>
	);
	return (
		<Row>
			<Button variant="outlined" onClick={() => setDrawerOpen(true)}>
				Open Drawer
			</Button>
			<Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
				{content(() => setDrawerOpen(false))}
			</Drawer>
			<Button variant="outlined" onClick={() => setSwipeableOpen(true)}>
				Open SwipeableDrawer
			</Button>
			<SwipeableDrawer
				anchor="right"
				open={swipeableOpen}
				onOpen={() => setSwipeableOpen(true)}
				onClose={() => setSwipeableOpen(false)}
			>
				{content(() => setSwipeableOpen(false))}
			</SwipeableDrawer>
		</Row>
	);
};

const actions = [
	{
		icon: <FileCopyIcon />,
		name: "Copy",
	},
	{
		icon: <SaveIcon />,
		name: "Save",
	},
	{
		icon: <ShareIcon />,
		name: "Share",
	},
];

export const Popups: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Menu · MenuItem · MenuList">
				<MenuDemo />
			</Section>
			<Section title="Drawer · SwipeableDrawer">
				<DrawersDemo />
			</Section>
			<Section title="SpeedDial · SpeedDialAction · SpeedDialIcon">
				<Box
					sx={{
						position: "relative",
						height: 240,
						width: 200,
					}}
				>
					<SpeedDial
						ariaLabel="Session actions"
						icon={<SpeedDialIcon />}
						sx={{
							position: "absolute",
							bottom: 0,
							right: 0,
						}}
					>
						{actions.map((action) => (
							<SpeedDialAction
								key={action.name}
								icon={action.icon}
								slotProps={{
									tooltip: {
										title: action.name,
									},
								}}
							/>
						))}
					</SpeedDial>
				</Box>
			</Section>
		</Stack>
	),
};

const MobileStepperDemo = () => {
	const [active, setActive] = useState(0);
	return (
		<MobileStepper
			variant="dots"
			steps={steps.length}
			position="static"
			activeStep={active}
			sx={{
				width: 360,
			}}
			nextButton={
				<Button
					size="small"
					onClick={() => setActive(active + 1)}
					disabled={active === steps.length - 1}
				>
					Next
					<KeyboardArrowRight />
				</Button>
			}
			backButton={
				<Button
					size="small"
					onClick={() => setActive(active - 1)}
					disabled={active === 0}
				>
					<KeyboardArrowLeft />
					Back
				</Button>
			}
		/>
	);
};

const NonLinearStepperDemo = () => {
	const [active, setActive] = useState(1);
	return (
		<Stepper nonLinear activeStep={active} connector={<StepConnector />}>
			{steps.map((label, index) => (
				<Step key={label} completed={index < active}>
					<StepButton color="inherit" onClick={() => setActive(index)}>
						{label}
					</StepButton>
				</Step>
			))}
		</Stepper>
	);
};

/**
 * Stepper, Step, StepLabel, StepButton, StepContent, StepConnector, StepIcon
 * and MobileStepper.
 */
export const Steppers: Story = {
	render: () => (
		<Stack
			spacing={4}
			sx={{
				maxWidth: 640,
			}}
		>
			<Section title="Horizontal · StepLabel">
				<Stepper activeStep={1} alternativeLabel>
					{steps.map((label) => (
						<Step key={label}>
							<StepLabel>{label}</StepLabel>
						</Step>
					))}
				</Stepper>
			</Section>
			<Section title="Non-linear · StepButton · StepConnector">
				<NonLinearStepperDemo />
			</Section>
			<Section title="Vertical · StepContent">
				<Stepper activeStep={1} orientation="vertical">
					{steps.map((label) => (
						<Step key={label}>
							<StepLabel>{label}</StepLabel>
							<StepContent>
								<Typography variant="body2">Details for “{label}”.</Typography>
							</StepContent>
						</Step>
					))}
				</Stepper>
			</Section>
			<Section title="StepIcon">
				<Row>
					<StepIcon icon={1} />
					<StepIcon icon={2} active />
					<StepIcon icon={3} completed />
					<StepIcon icon={4} error />
				</Row>
			</Section>
			<Section title="MobileStepper">
				<MobileStepperDemo />
			</Section>
		</Stack>
	),
};

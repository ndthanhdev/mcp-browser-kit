import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ClickAwayListener from "@mui/material/ClickAwayListener";
import Collapse from "@mui/material/Collapse";
import Fade from "@mui/material/Fade";
import FormControlLabel from "@mui/material/FormControlLabel";
import GlobalStyles from "@mui/material/GlobalStyles";
import Grow from "@mui/material/Grow";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Modal from "@mui/material/Modal";
import NoSsr from "@mui/material/NoSsr";
import Paper from "@mui/material/Paper";
import Popover from "@mui/material/Popover";
import Popper from "@mui/material/Popper";
import Portal from "@mui/material/Portal";
import ScopedCssBaseline from "@mui/material/ScopedCssBaseline";
import Slide from "@mui/material/Slide";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import Zoom from "@mui/material/Zoom";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { type MouseEvent, useRef, useState } from "react";
import { Row, Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Utils",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

const Tile = ({ label }: { label: string }) => (
	<Paper
		elevation={4}
		sx={{
			width: 96,
			height: 96,
			display: "grid",
			placeItems: "center",
		}}
	>
		{label}
	</Paper>
);

const TransitionsDemo = () => {
	const [shown, setShown] = useState(true);
	const slideContainer = useRef<HTMLDivElement>(null);
	return (
		<Stack spacing={2}>
			<FormControlLabel
				control={<Switch checked={shown} onChange={() => setShown(!shown)} />}
				label="Show"
			/>
			<Row>
				<Box
					sx={{
						width: 96,
						height: 96,
					}}
				>
					<Collapse in={shown}>
						<Tile label="Collapse" />
					</Collapse>
				</Box>
				<Fade in={shown}>
					<Box>
						<Tile label="Fade" />
					</Box>
				</Fade>
				<Grow in={shown}>
					<Box>
						<Tile label="Grow" />
					</Box>
				</Grow>
				<Box
					ref={slideContainer}
					sx={{
						overflow: "hidden",
					}}
				>
					<Slide in={shown} direction="up" container={slideContainer.current}>
						<Box>
							<Tile label="Slide" />
						</Box>
					</Slide>
				</Box>
				<Zoom in={shown}>
					<Box>
						<Tile label="Zoom" />
					</Box>
				</Zoom>
			</Row>
		</Stack>
	);
};

/** Collapse, Fade, Grow, Slide and Zoom, all on brand motion timings. */
export const Transitions: Story = {
	render: () => <TransitionsDemo />,
};

const PopupsDemo = () => {
	const [modalOpen, setModalOpen] = useState(false);
	const [popoverAnchor, setPopoverAnchor] = useState<HTMLElement | null>(null);
	const [popperAnchor, setPopperAnchor] = useState<HTMLElement | null>(null);
	return (
		<Stack spacing={3}>
			<Section
				title="Modal"
				description="The primitive under Dialog, Drawer, Menu and Popover; it also traps focus."
			>
				<Row>
					<Button variant="outlined" onClick={() => setModalOpen(true)}>
						Open modal
					</Button>
				</Row>
				<Modal
					open={modalOpen}
					onClose={() => setModalOpen(false)}
					aria-labelledby="modal-title"
				>
					<Paper
						sx={{
							position: "absolute",
							top: "50%",
							left: "50%",
							transform: "translate(-50%, -50%)",
							width: 320,
							p: 3,
						}}
					>
						<Typography id="modal-title" variant="h6">
							A bare Modal
						</Typography>
						<Typography variant="body2" color="text.secondary">
							Press Escape or click the backdrop to close.
						</Typography>
					</Paper>
				</Modal>
			</Section>
			<Section title="Popover">
				<Row>
					<Button
						variant="outlined"
						onClick={(event: MouseEvent<HTMLElement>) =>
							setPopoverAnchor(event.currentTarget)
						}
					>
						Open popover
					</Button>
				</Row>
				<Popover
					open={Boolean(popoverAnchor)}
					anchorEl={popoverAnchor}
					onClose={() => setPopoverAnchor(null)}
					anchorOrigin={{
						vertical: "bottom",
						horizontal: "left",
					}}
				>
					<Typography
						sx={{
							p: 2,
						}}
					>
						Popover content.
					</Typography>
				</Popover>
			</Section>
			<Section title="Popper · ClickAwayListener">
				<ClickAwayListener onClickAway={() => setPopperAnchor(null)}>
					<Box>
						<Button
							variant="outlined"
							onClick={(event: MouseEvent<HTMLElement>) =>
								setPopperAnchor(popperAnchor ? null : event.currentTarget)
							}
						>
							Toggle popper
						</Button>
						<Popper
							open={Boolean(popperAnchor)}
							anchorEl={popperAnchor}
							placement="right"
						>
							<Paper
								sx={{
									p: 2,
									ml: 1,
								}}
							>
								Click anywhere else to close.
							</Paper>
						</Popper>
					</Box>
				</ClickAwayListener>
			</Section>
		</Stack>
	);
};

export const Popups: Story = {
	render: () => <PopupsDemo />,
};

const MediaQueryDemo = () => {
	const wide = useMediaQuery("(min-width: 900px)");
	const dark = useMediaQuery("(prefers-color-scheme: dark)");
	const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
	return (
		<Typography
			variant="body2"
			component="pre"
			sx={{
				fontFamily: "monospace",
			}}
		>
			{`min-width: 900px          ${wide}
prefers-color-scheme dark ${dark}
prefers-reduced-motion    ${reduced}`}
		</Typography>
	);
};

const PortalDemo = () => {
	const target = useRef<HTMLDivElement>(null);
	const [mounted, setMounted] = useState(false);
	return (
		<Stack spacing={1}>
			<Row>
				<Button variant="outlined" onClick={() => setMounted(!mounted)}>
					{mounted ? "Unmount" : "Mount"} portal
				</Button>
				{mounted && (
					<Portal container={() => target.current}>
						<Typography variant="body2">Rendered through a Portal.</Typography>
					</Portal>
				)}
			</Row>
			<Box
				ref={target}
				sx={{
					p: 1.5,
					minHeight: 48,
					border: "1px dashed",
					borderColor: "divider",
					borderRadius: 1,
				}}
			/>
		</Stack>
	);
};

/**
 * CssBaseline and the color-scheme flash-prevention script are applied by
 * `MbkThemeProvider` itself (the script is deliberately left out; see its doc
 * comment), so they are not demoed separately.
 */
export const Misc: Story = {
	render: () => (
		<Stack spacing={3}>
			<Section title="Portal">
				<PortalDemo />
			</Section>
			<Section title="NoSsr">
				<NoSsr fallback={<Typography>Server fallback</Typography>}>
					<Typography variant="body2">Rendered on the client only.</Typography>
				</NoSsr>
			</Section>
			<Section title="useMediaQuery">
				<MediaQueryDemo />
			</Section>
			<Section title="GlobalStyles">
				<GlobalStyles
					styles={{
						".global-styles-demo": {
							fontStyle: "italic",
						},
					}}
				/>
				<Typography className="global-styles-demo" variant="body2">
					Italic, from a GlobalStyles rule.
				</Typography>
			</Section>
			<Section title="ScopedCssBaseline">
				<ScopedCssBaseline>
					<Typography
						variant="body2"
						sx={{
							p: 1,
						}}
					>
						Baseline styles applied only inside this subtree.
					</Typography>
				</ScopedCssBaseline>
			</Section>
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

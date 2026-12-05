import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import Backdrop from "@mui/material/Backdrop";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import LinearProgress from "@mui/material/LinearProgress";
import Skeleton from "@mui/material/Skeleton";
import Snackbar from "@mui/material/Snackbar";
import SnackbarContent from "@mui/material/SnackbarContent";
import Stack from "@mui/material/Stack";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Row, Section } from "../story-kit";

const meta = {
	title: "ui-lib/Components/Feedback",
	parameters: {
		layout: "padded",
	},
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const Alerts: Story = {
	render: () => (
		<Stack
			spacing={1.5}
			sx={{
				maxWidth: 560,
			}}
		>
			<Alert severity="success">
				<AlertTitle>AlertTitle</AlertTitle>
				Standard variant with a title.
			</Alert>
			<Alert severity="info" variant="outlined">
				Outlined variant.
			</Alert>
			<Alert severity="warning" variant="filled">
				Filled variant.
			</Alert>
			<Alert
				severity="error"
				action={
					<Button color="inherit" size="small">
						Retry
					</Button>
				}
				onClose={() => undefined}
			>
				With an action and a close button.
			</Alert>
		</Stack>
	),
};

export const Progress: Story = {
	render: () => (
		<Stack
			spacing={3}
			sx={{
				width: 360,
			}}
		>
			<Section title="CircularProgress">
				<Row>
					<CircularProgress aria-label="Loading" />
					<CircularProgress
						variant="determinate"
						value={66}
						aria-label="Two-thirds done"
					/>
					<CircularProgress size={20} color="secondary" aria-label="Loading" />
				</Row>
			</Section>
			<Section title="LinearProgress">
				<Stack spacing={1.5}>
					<LinearProgress aria-label="Loading" />
					<LinearProgress
						variant="determinate"
						value={40}
						aria-label="40% done"
					/>
					<LinearProgress
						variant="buffer"
						value={40}
						valueBuffer={70}
						aria-label="Buffering"
					/>
				</Stack>
			</Section>
			<Section title="Skeleton">
				<Stack spacing={1}>
					<Skeleton variant="text" width="60%" />
					<Row>
						<Skeleton variant="circular" width={40} height={40} />
						<Skeleton variant="rounded" width={200} height={40} />
					</Row>
					<Skeleton variant="rectangular" height={80} animation="wave" />
				</Stack>
			</Section>
		</Stack>
	),
};

const OverlaysDemo = () => {
	const [dialogOpen, setDialogOpen] = useState(false);
	const [snackbarOpen, setSnackbarOpen] = useState(false);
	const [backdropOpen, setBackdropOpen] = useState(false);
	return (
		<Stack spacing={3}>
			<Section title="Dialog · DialogTitle · DialogContent · DialogContentText · DialogActions">
				<Row>
					<Button variant="outlined" onClick={() => setDialogOpen(true)}>
						Open dialog
					</Button>
				</Row>
				<Dialog
					open={dialogOpen}
					onClose={() => setDialogOpen(false)}
					aria-labelledby="dialog-title"
				>
					<DialogTitle id="dialog-title">Disconnect provider?</DialogTitle>
					<DialogContent>
						<DialogContentText>
							Sessions using this provider will stop until you reconnect.
						</DialogContentText>
					</DialogContent>
					<DialogActions>
						<Button onClick={() => setDialogOpen(false)}>Cancel</Button>
						<Button
							variant="contained"
							color="error"
							onClick={() => setDialogOpen(false)}
						>
							Disconnect
						</Button>
					</DialogActions>
				</Dialog>
			</Section>
			<Section title="Snackbar · SnackbarContent">
				<Row>
					<Button variant="outlined" onClick={() => setSnackbarOpen(true)}>
						Show snackbar
					</Button>
				</Row>
				<SnackbarContent
					message="SnackbarContent, rendered inline."
					action={
						<Button color="inherit" size="small">
							Undo
						</Button>
					}
					sx={{
						maxWidth: 420,
					}}
				/>
				<Snackbar
					open={snackbarOpen}
					autoHideDuration={4000}
					onClose={() => setSnackbarOpen(false)}
					message="Settings saved"
				/>
			</Section>
			<Section title="Backdrop">
				<Row>
					<Button variant="outlined" onClick={() => setBackdropOpen(true)}>
						Show backdrop
					</Button>
				</Row>
				<Backdrop
					open={backdropOpen}
					onClick={() => setBackdropOpen(false)}
					sx={(theme) => ({
						zIndex: theme.zIndex.drawer + 1,
						color: theme.palette.common.white,
					})}
				>
					<CircularProgress color="inherit" aria-label="Loading" />
				</Backdrop>
			</Section>
		</Stack>
	);
};

export const Overlays: Story = {
	render: () => <OverlaysDemo />,
};

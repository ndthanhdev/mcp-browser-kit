import type {
	AgentSession,
	AgentSessionStatus,
} from "@mcp-browser-kit/core-extension";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { relativeTime } from "@/utils/relative-time";

export interface SessionListItemProps {
	session: AgentSession;
	selected: boolean;
	/** Anchor target for this chat's thread. */
	href: string;
	/** When provided, renders a 3-dots actions menu with confirmed delete. */
	onDelete?: () => void;
}

const statusColor: Record<
	AgentSessionStatus,
	"default" | "info" | "error" | "success"
> = {
	idle: "default",
	running: "info",
	error: "error",
	ended: "success",
};

/** One chat thread in the session list. */
export const SessionListItem = ({
	session,
	selected,
	href,
	onDelete,
}: SessionListItemProps) => {
	const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
	const [confirmOpen, setConfirmOpen] = useState(false);
	const menuOpen = Boolean(anchorEl);
	const title = session.title ?? "New chat";

	return (
		<>
			<ListItem
				disablePadding
				sx={(theme) => ({
					"& .thread-actions-button": {
						opacity: menuOpen ? 1 : 0,
						transition: theme.transitions.create("opacity", {
							duration: theme.transitions.duration.shortest,
						}),
					},
					"&:hover .thread-actions-button, &:focus-within .thread-actions-button":
						{
							opacity: 1,
						},
					"@media (hover: none)": {
						"& .thread-actions-button": {
							opacity: 1,
						},
					},
				})}
				secondaryAction={
					onDelete ? (
						<Tooltip title="Thread actions">
							<IconButton
								className="thread-actions-button"
								edge="end"
								size="small"
								aria-label="Thread actions"
								aria-haspopup="menu"
								aria-expanded={menuOpen ? "true" : undefined}
								onClick={(event) => {
									setAnchorEl(event.currentTarget);
								}}
							>
								<MoreHorizIcon fontSize="small" />
							</IconButton>
						</Tooltip>
					) : undefined
				}
			>
				<ListItemButton
					selected={selected}
					aria-current={selected ? "page" : undefined}
					dense
					component="a"
					href={href}
				>
					<ListItemText
						primary={
							<Typography variant="body2" noWrap>
								{title}
							</Typography>
						}
						secondary={
							<Stack
								component="span"
								direction="row"
								spacing={0.5}
								sx={{
									alignItems: "center",
								}}
							>
								{session.status === "idle" ? null : (
									<Chip
										label={session.status}
										size="small"
										color={statusColor[session.status]}
										variant="outlined"
									/>
								)}
								<Typography variant="caption" color="text.secondary">
									{relativeTime(session.updatedAt, Date.now())}
								</Typography>
							</Stack>
						}
					/>
				</ListItemButton>
			</ListItem>

			{onDelete ? (
				<>
					<Menu
						anchorEl={anchorEl}
						open={menuOpen}
						onClose={() => setAnchorEl(null)}
						anchorOrigin={{
							vertical: "bottom",
							horizontal: "right",
						}}
						transformOrigin={{
							vertical: "top",
							horizontal: "right",
						}}
					>
						<MenuItem
							dense
							onClick={() => {
								setAnchorEl(null);
								setConfirmOpen(true);
							}}
							sx={{
								color: "error.main",
							}}
						>
							<ListItemIcon
								sx={{
									minWidth: 28,
								}}
							>
								<DeleteOutlinedIcon fontSize="small" color="error" />
							</ListItemIcon>
							<ListItemText primary="Delete" />
						</MenuItem>
					</Menu>

					<Dialog
						open={confirmOpen}
						onClose={() => setConfirmOpen(false)}
						maxWidth="xs"
						fullWidth
					>
						<DialogTitle>Delete thread?</DialogTitle>
						<DialogContent>
							<DialogContentText>
								{`This will permanently delete "${title}" and its message history.`}
							</DialogContentText>
						</DialogContent>
						<DialogActions>
							<Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
							<Button
								variant="contained"
								color="error"
								onClick={() => {
									setConfirmOpen(false);
									onDelete();
								}}
							>
								Delete
							</Button>
						</DialogActions>
					</Dialog>
				</>
			) : null}
		</>
	);
};

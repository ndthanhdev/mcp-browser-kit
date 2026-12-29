import type {
	AgentSession,
	AgentSessionStatus,
} from "@mcp-browser-kit/core-extension";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import ForumIcon from "@mui/icons-material/Forum";
import SearchIcon from "@mui/icons-material/Search";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import Divider from "@mui/material/Divider";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import {
	type KeyboardEvent,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { relativeTime } from "@/utils/relative-time";

export interface ConversationSearchDialogProps {
	open: boolean;
	sessions: AgentSession[];
	activeSessionId?: string;
	onClose: () => void;
	onSelectSession: (sessionId: string) => void;
	onNewConversation: () => void;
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

/** Command-palette style modal for searching and jumping to conversations. */
export const ConversationSearchDialog = ({
	open,
	sessions,
	activeSessionId,
	onClose,
	onSelectSession,
	onNewConversation,
}: ConversationSearchDialogProps) => {
	const [query, setQuery] = useState("");
	const [highlightedIndex, setHighlightedIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLUListElement>(null);

	const filtered = useMemo(() => {
		const trimmed = query.trim().toLowerCase();
		const sorted = [
			...sessions,
		].sort((a, b) => b.updatedAt - a.updatedAt);
		if (!trimmed) {
			return sorted;
		}
		return sorted.filter((session) => {
			const title = (session.title ?? "New chat").toLowerCase();
			return (
				title.includes(trimmed) ||
				session.status.toLowerCase().includes(trimmed)
			);
		});
	}, [
		sessions,
		query,
	]);

	const safeIndex =
		filtered.length > 0 ? Math.min(highlightedIndex, filtered.length - 1) : -1;
	const highlightedId =
		safeIndex >= 0 ? filtered[safeIndex]?.sessionId : undefined;

	useEffect(() => {
		if (!open) {
			return;
		}
		const frame = requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
		return () => {
			cancelAnimationFrame(frame);
		};
	}, [
		open,
	]);

	useEffect(() => {
		if (!(open && highlightedId)) {
			return;
		}
		const active = listRef.current?.querySelector<HTMLElement>(
			'[data-highlighted="true"]',
		);
		if (typeof active?.scrollIntoView === "function") {
			active.scrollIntoView({
				block: "nearest",
			});
		}
	}, [
		open,
		highlightedId,
	]);

	const handleClose = () => {
		setQuery("");
		setHighlightedIndex(0);
		onClose();
	};

	const handleSelect = (sessionId: string) => {
		setQuery("");
		setHighlightedIndex(0);
		onSelectSession(sessionId);
	};

	const handleNewConversation = () => {
		setQuery("");
		setHighlightedIndex(0);
		onNewConversation();
	};

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key === "ArrowDown") {
			event.preventDefault();
			if (filtered.length > 0) {
				setHighlightedIndex((current) => (current + 1) % filtered.length);
			}
			return;
		}
		if (event.key === "ArrowUp") {
			event.preventDefault();
			if (filtered.length > 0) {
				setHighlightedIndex(
					(current) => (current - 1 + filtered.length) % filtered.length,
				);
			}
			return;
		}
		if (event.key === "Enter" && safeIndex >= 0) {
			event.preventDefault();
			const target = filtered[safeIndex];
			if (target) {
				handleSelect(target.sessionId);
			}
		}
	};

	return (
		<Dialog
			open={open}
			onClose={handleClose}
			maxWidth="sm"
			fullWidth
			aria-label="Search conversations"
			slotProps={{
				paper: {
					sx: {
						alignSelf: "flex-start",
						mt: 10,
						overflow: "hidden",
					},
				},
				transition: {
					onEntered: () => {
						inputRef.current?.focus();
					},
				},
			}}
		>
			<Box
				onKeyDown={handleKeyDown}
				sx={{
					display: "flex",
					flexDirection: "column",
				}}
			>
				<Stack
					direction="row"
					spacing={1}
					sx={{
						px: 2,
						py: 1.25,
						alignItems: "center",
					}}
				>
					<SearchIcon fontSize="small" color="action" />
					<InputBase
						inputRef={inputRef}
						autoFocus
						fullWidth
						value={query}
						placeholder="Search conversations…"
						inputProps={{
							"aria-label": "Search conversations",
						}}
						onChange={(event) => {
							setQuery(event.target.value);
							setHighlightedIndex(0);
						}}
					/>
					{query ? (
						<IconButton
							size="small"
							aria-label="Clear search"
							onClick={() => {
								setQuery("");
								setHighlightedIndex(0);
							}}
						>
							<CloseIcon fontSize="small" />
						</IconButton>
					) : null}
				</Stack>

				<Divider />

				{filtered.length === 0 ? (
					<Stack
						spacing={1.5}
						sx={{
							p: 4,
							alignItems: "center",
							textAlign: "center",
						}}
					>
						<Typography variant="body2" color="text.secondary">
							{sessions.length === 0
								? "No conversations yet."
								: `No conversations matching "${query.trim()}".`}
						</Typography>
						<Button
							size="small"
							variant="outlined"
							startIcon={<AddIcon />}
							onClick={handleNewConversation}
						>
							New chat
						</Button>
					</Stack>
				) : (
					<List
						ref={listRef}
						dense
						sx={{
							maxHeight: 360,
							overflowY: "auto",
							py: 0.5,
						}}
					>
						{filtered.map((session, index) => (
							<ListItemButton
								key={session.sessionId}
								selected={index === safeIndex}
								data-highlighted={index === safeIndex ? "true" : undefined}
								onMouseEnter={() => setHighlightedIndex(index)}
								onClick={() => handleSelect(session.sessionId)}
							>
								<ListItemIcon
									sx={{
										minWidth: 32,
									}}
								>
									<ForumIcon
										fontSize="small"
										color={
											session.sessionId === activeSessionId
												? "primary"
												: "action"
										}
									/>
								</ListItemIcon>
								<ListItemText
									primary={
										<Typography variant="body2" noWrap>
											{session.title ?? "New chat"}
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
						))}
					</List>
				)}

				<Divider />

				<Stack
					direction="row"
					spacing={1}
					sx={{
						px: 2,
						py: 1,
						alignItems: "center",
						justifyContent: "space-between",
						bgcolor: "action.hover",
					}}
				>
					<Typography variant="caption" color="text.secondary">
						↑↓ Navigate · ↵ Open · Esc Close
					</Typography>
					<Button
						size="small"
						startIcon={<AddIcon />}
						onClick={handleNewConversation}
					>
						New chat
					</Button>
				</Stack>
			</Box>
		</Dialog>
	);
};

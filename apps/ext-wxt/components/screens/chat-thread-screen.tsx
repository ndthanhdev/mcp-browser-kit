import type { AgentSession } from "@mcp-browser-kit/core-extension";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ForumIcon from "@mui/icons-material/Forum";
import Alert from "@mui/material/Alert";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Composer } from "@/components/fragments/composer";
import { MessageList } from "@/components/fragments/message-list";
import type { ThreadItem } from "@/types/thread-item";

export interface ChatThreadScreenProps {
	/** Undefined when composing a draft new chat before the first message. */
	session?: AgentSession;
	items: ThreadItem[];
	typing: boolean;
	expandedToolIds: string[];
	draft: string;
	composerDisabled?: boolean;
	/** Anchor target for the chats button. */
	chatsHref: string;
	/** Opens the full-tab Dashboard web page. */
	onOpenDashboard: () => void;
	onDraftChange: (draft: string) => void;
	onSend: () => void;
	onStop: () => void;
	/** Shown above the composer when the agent could not be reached. */
	error?: string;
}

/** The default sidepanel screen: one session's transcript plus its composer. */
export const ChatThreadScreen = ({
	session,
	items,
	typing,
	expandedToolIds,
	draft,
	composerDisabled = false,
	chatsHref,
	onOpenDashboard,
	onDraftChange,
	onSend,
	onStop,
	error,
}: ChatThreadScreenProps) => {
	const isEmptyThread = items.length === 0 && !typing;

	return (
		<>
			<AppBar position="static" color="default" elevation={0}>
				<Toolbar
					variant="dense"
					sx={{
						gap: 1,
					}}
				>
					<Tooltip title="Chats">
						<IconButton
							edge="start"
							color="inherit"
							component="a"
							href={chatsHref}
							aria-label="Chats"
						>
							<ForumIcon />
						</IconButton>
					</Tooltip>
					<Typography
						variant="subtitle2"
						noWrap
						sx={{
							flexGrow: 1,
						}}
					>
						{session?.title ?? "New chat"}
					</Typography>
					<Tooltip title="Dashboard">
						<IconButton
							edge="end"
							color="inherit"
							aria-label="Dashboard"
							onClick={onOpenDashboard}
						>
							<DashboardIcon />
						</IconButton>
					</Tooltip>
				</Toolbar>
			</AppBar>

			<Box
				sx={{
					flex: 1,
					minHeight: 0,
					display: "flex",
					flexDirection: "column",
					justifyContent: isEmptyThread ? "flex-end" : "flex-start",
					overflow: "hidden",
				}}
			>
				{isEmptyThread ? (
					<Stack
						spacing={0.5}
						sx={{
							textAlign: "center",
							px: 2.5,
							pb: 2,
						}}
					>
						<Typography
							variant="h6"
							sx={{
								fontWeight: 500,
							}}
						>
							Ask the agent to do something
						</Typography>
						<Typography variant="body2" color="text.secondary">
							It can read the page, click elements and fill in forms on your
							behalf.
						</Typography>
					</Stack>
				) : (
					<MessageList
						items={items}
						typing={typing}
						expandedToolIds={expandedToolIds}
					/>
				)}
			</Box>

			<Box>
				{error ? (
					<Box
						sx={{
							px: 1.5,
							pb: 0.5,
						}}
					>
						<Alert severity="error">{error}</Alert>
					</Box>
				) : null}

				<Composer
					elevated={isEmptyThread}
					running={session?.status === "running"}
					disabled={composerDisabled}
					draft={draft}
					onDraftChange={onDraftChange}
					onSend={onSend}
					onStop={onStop}
				/>
			</Box>

			<Box
				aria-hidden
				sx={(theme) => ({
					flexGrow: isEmptyThread ? 1.15 : 0,
					flexShrink: 1,
					flexBasis: 0,
					minHeight: 0,
					transition: theme.transitions.create("flex-grow", {
						duration: theme.transitions.duration.standard,
						easing: theme.transitions.easing.easeInOut,
					}),
				})}
			/>
		</>
	);
};

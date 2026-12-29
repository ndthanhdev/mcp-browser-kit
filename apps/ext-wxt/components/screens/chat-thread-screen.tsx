import type { AgentSession } from "@mcp-browser-kit/core-extension";
import DashboardIcon from "@mui/icons-material/Dashboard";
import ForumIcon from "@mui/icons-material/Forum";
import Alert from "@mui/material/Alert";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Toolbar from "@mui/material/Toolbar";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { Composer } from "@/components/fragments/composer";
import { MessageList } from "@/components/fragments/message-list";
import type { ThreadItem } from "@/types/thread-item";

export interface ChatThreadScreenProps {
	session: AgentSession;
	items: ThreadItem[];
	typing: boolean;
	expandedToolIds: string[];
	draft: string;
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
	chatsHref,
	onOpenDashboard,
	onDraftChange,
	onSend,
	onStop,
	error,
}: ChatThreadScreenProps) => (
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
					{session.title ?? "New chat"}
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
				display: "flex",
				flexDirection: "column",
				minHeight: 0,
			}}
		>
			<MessageList
				items={items}
				typing={typing}
				expandedToolIds={expandedToolIds}
			/>
		</Box>

		{error ? (
			<Alert severity="error" square>
				{error}
			</Alert>
		) : null}

		<Composer
			running={session.status === "running"}
			draft={draft}
			onDraftChange={onDraftChange}
			onSend={onSend}
			onStop={onStop}
		/>
	</>
);

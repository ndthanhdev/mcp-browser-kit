import type { AgentSession } from "@mcp-browser-kit/core-extension";
import ChatIcon from "@mui/icons-material/Chat";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { EmptyState } from "@/components/elements/empty-state";
import { Composer } from "@/components/fragments/composer";
import { MessageList } from "@/components/fragments/message-list";
import type { ThreadItem } from "@/types/thread-item";

export interface DashboardChatsScreenProps {
	activeSession?: AgentSession;
	hasSessions: boolean;
	items: ThreadItem[];
	typing: boolean;
	expandedToolIds: string[];
	draft: string;
	onNewConversation: () => void;
	onDraftChange: (draft: string) => void;
	onSend: () => void;
	onStop: () => void;
	/** Shown above the composer or empty state when the agent could not be reached. */
	error?: string;
}

const CHAT_CONTENT_MAX_WIDTH = 768;

/** Single-pane interactive chat workspace rendered inside `DashboardShell`. */
export const DashboardChatsScreen = ({
	activeSession,
	hasSessions,
	items,
	typing,
	expandedToolIds,
	draft,
	onNewConversation,
	onDraftChange,
	onSend,
	onStop,
	error,
}: DashboardChatsScreenProps) => (
	<Box
		sx={{
			flex: 1,
			minWidth: 0,
			minHeight: 0,
			display: "flex",
			flexDirection: "column",
			overflow: "hidden",
		}}
	>
		{activeSession ? (
			<>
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
						maxWidth={CHAT_CONTENT_MAX_WIDTH}
					/>
				</Box>
				{error ? (
					<Box
						sx={{
							width: "100%",
							maxWidth: CHAT_CONTENT_MAX_WIDTH,
							mx: "auto",
							px: 1.5,
						}}
					>
						<Alert severity="error">{error}</Alert>
					</Box>
				) : null}
				<Box
					sx={{
						width: "100%",
						maxWidth: CHAT_CONTENT_MAX_WIDTH,
						mx: "auto",
						pb: 0.5,
					}}
				>
					<Composer
						running={activeSession.status === "running"}
						draft={draft}
						onDraftChange={onDraftChange}
						onSend={onSend}
						onStop={onStop}
					/>
				</Box>
			</>
		) : (
			<>
				{error ? (
					<Alert severity="error" square>
						{error}
					</Alert>
				) : null}
				<EmptyState
					icon={<ChatIcon fontSize="inherit" />}
					title={hasSessions ? "Select a conversation" : "Start a conversation"}
					description={
						hasSessions
							? "Choose a conversation from the sidebar or start a new one."
							: "Your chat history is saved locally and stays available across restarts."
					}
					action={
						<Button
							size="small"
							variant="contained"
							onClick={onNewConversation}
						>
							New chat
						</Button>
					}
				/>
			</>
		)}
	</Box>
);

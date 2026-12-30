import type { AgentSession } from "@mcp-browser-kit/core-extension";
import ChatIcon from "@mui/icons-material/Chat";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import { EmptyState } from "@/components/elements/empty-state";
import { Composer } from "@/components/fragments/composer";
import { MessageList } from "@/components/fragments/message-list";
import type { ThreadItem } from "@/types/thread-item";

export interface DashboardChatsScreenProps {
	activeSession?: AgentSession;
	/** True while an existing session is hydrating from the background. */
	loading?: boolean;
	/** True when a requested session id could not be found after hydration. */
	sessionMissing?: boolean;
	items: ThreadItem[];
	typing: boolean;
	expandedToolIds: string[];
	draft: string;
	composerDisabled?: boolean;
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
	loading = false,
	sessionMissing = false,
	items,
	typing,
	expandedToolIds,
	draft,
	composerDisabled = false,
	onNewConversation,
	onDraftChange,
	onSend,
	onStop,
	error,
}: DashboardChatsScreenProps) => {
	const isEmptyThread = items.length === 0 && !typing;

	return (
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
			{loading ? (
				<EmptyState
					icon={<ChatIcon fontSize="inherit" />}
					title="Loading chat…"
				/>
			) : sessionMissing ? (
				<>
					{error ? (
						<Alert severity="error" square>
							{error}
						</Alert>
					) : null}
					<EmptyState
						icon={<ChatIcon fontSize="inherit" />}
						title="This chat is no longer available"
						description="It may have been deleted."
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
			) : (
				<>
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
									width: "100%",
									maxWidth: CHAT_CONTENT_MAX_WIDTH,
									mx: "auto",
									textAlign: "center",
									px: 3,
									pb: 2.5,
								}}
							>
								<Typography
									variant="h5"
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
								maxWidth={CHAT_CONTENT_MAX_WIDTH}
							/>
						)}
					</Box>

					<Box
						sx={(theme) => ({
							width: "100%",
							maxWidth: CHAT_CONTENT_MAX_WIDTH,
							mx: "auto",
							pb: isEmptyThread ? 0 : 0.5,
							transition: theme.transitions.create("padding-bottom", {
								duration: theme.transitions.duration.standard,
								easing: theme.transitions.easing.easeInOut,
							}),
						})}
					>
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
							expanded={isEmptyThread}
							running={activeSession?.status === "running"}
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
			)}
		</Box>
	);
};

import ChatIcon from "@mui/icons-material/Chat";
import Button from "@mui/material/Button";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { EmptyState } from "@/components/elements/empty-state";
import { ChatThreadScreen } from "@/components/screens/chat-thread-screen";
import { useAgentSessions, useAgentThread } from "@/hooks/use-agent";
import { hrefs, routePaths } from "@/routes/paths";
import { openDashboard } from "@/utils/open-dashboard";

/**
 * One chat thread. Serves `/` (resuming the newest session when history exists,
 * or showing a blank draft composer when none exists), `/chats/new` (explicit
 * blank draft composer), and `/chats/:sessionId`.
 */
export const ChatPage = () => {
	const { pathname } = useLocation();
	const { sessionId } = useParams();
	const navigate = useNavigate();
	const {
		sessions,
		error: sessionsError,
		startSessionWithMessage,
	} = useAgentSessions();
	const {
		session,
		items,
		typing,
		hydrated,
		error: threadError,
		sendMessage,
		cancel,
	} = useAgentThread(sessionId);
	const [draft, setDraft] = useState("");
	const [starting, setStarting] = useState(false);
	const [startError, setStartError] = useState<string>();
	const startingRef = useRef(false);
	const pendingSessionIdRef = useRef<string | undefined>(undefined);

	const isExplicitNewChat = pathname === routePaths.newChat;

	// Resume the newest session when opening the sidepanel at `/` with existing history.
	useEffect(() => {
		if (sessionId || isExplicitNewChat || !sessions || sessions.length === 0) {
			return;
		}
		const newest = [
			...sessions,
		].sort((a, b) => b.updatedAt - a.updatedAt)[0];
		if (newest) {
			void navigate(hrefs.chat(newest.sessionId).slice(1), {
				replace: true,
			});
		}
	}, [
		sessionId,
		isExplicitNewChat,
		sessions,
		navigate,
	]);

	useEffect(() => {
		if (sessionId) {
			setStartError(undefined);
		}
		if (
			pendingSessionIdRef.current &&
			(sessionId !== pendingSessionIdRef.current || hydrated)
		) {
			pendingSessionIdRef.current = undefined;
		}
	}, [
		sessionId,
		hydrated,
	]);

	const handleDraftChange = (next: string) => {
		setStartError(undefined);
		setDraft(next);
	};

	const handleSend = () => {
		const content = draft;
		if (!content.trim()) {
			return;
		}
		if (sessionId) {
			setDraft("");
			void sendMessage(content);
			return;
		}
		if (startingRef.current) {
			return;
		}
		startingRef.current = true;
		setStarting(true);
		setStartError(undefined);
		setDraft("");
		void startSessionWithMessage(content)
			.then((created) => {
				if (created) {
					pendingSessionIdRef.current = created.sessionId;
					void navigate(hrefs.chat(created.sessionId).slice(1), {
						replace: true,
					});
				}
			})
			.catch((cause) => {
				setDraft(content);
				setStartError(cause instanceof Error ? cause.message : String(cause));
			})
			.finally(() => {
				startingRef.current = false;
				setStarting(false);
			});
	};

	const loadingHome =
		!sessionId &&
		!isExplicitNewChat &&
		(sessions === undefined || sessions.length > 0);
	const isHydratingCreated = Boolean(
		sessionId && sessionId === pendingSessionIdRef.current && !hydrated,
	);
	const loadingSession = Boolean(sessionId) && !hydrated && !isHydratingCreated;

	if (loadingHome || loadingSession) {
		return (
			<EmptyState
				icon={<ChatIcon fontSize="inherit" />}
				title="Loading chat…"
			/>
		);
	}

	if (sessionId && hydrated && !session) {
		return (
			<EmptyState
				icon={<ChatIcon fontSize="inherit" />}
				title="This chat is no longer available"
				description="It may have been deleted."
				action={
					<Button
						size="small"
						onClick={() => {
							void navigate(routePaths.newChat, {
								replace: true,
							});
						}}
					>
						Start a new chat
					</Button>
				}
			/>
		);
	}

	return (
		<ChatThreadScreen
			session={session}
			items={sessionId ? items : []}
			typing={sessionId ? typing : false}
			// Tool detail rows start collapsed; expansion is local to the row.
			expandedToolIds={[]}
			draft={draft}
			composerDisabled={starting}
			chatsHref={hrefs.chats}
			onOpenDashboard={() => {
				void openDashboard();
			}}
			error={startError ?? threadError ?? sessionsError}
			onDraftChange={handleDraftChange}
			onSend={handleSend}
			onStop={() => {
				void cancel();
			}}
		/>
	);
};

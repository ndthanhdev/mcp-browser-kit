import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { DashboardChatsScreen } from "@/components/screens/dashboard-chats-screen";
import { useAgentThread } from "@/hooks/use-agent";
import { useDashboardOutletContext } from "@/routes/dashboard-layout";
import { dashboardHrefs, dashboardRoutePaths } from "@/routes/dashboard-paths";

const NEW_CHAT_DRAFT_KEY = "__new__";

/** Interactive Dashboard chat thread page backed by persistent agent sessions. */
export const DashboardChatsPage = () => {
	const { sessionId } = useParams();
	const navigate = useNavigate();
	const { sessionsError, startSessionWithMessage } =
		useDashboardOutletContext();
	const {
		session,
		items,
		typing,
		hydrated,
		error: threadError,
		sendMessage,
		cancel,
	} = useAgentThread(sessionId);
	const [draftsBySession, setDraftsBySession] = useState<
		Record<string, string>
	>({});
	const [starting, setStarting] = useState(false);
	const [startError, setStartError] = useState<string>();
	const startingRef = useRef(false);
	const pendingSessionIdRef = useRef<string | undefined>(undefined);

	const draftKey = sessionId ?? NEW_CHAT_DRAFT_KEY;
	const draft = draftsBySession[draftKey] ?? "";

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

	const setCurrentDraft = (next: string) => {
		setStartError(undefined);
		setDraftsBySession((current) => ({
			...current,
			[draftKey]: next,
		}));
	};

	const handleNewConversation = () => {
		setStartError(undefined);
		void navigate(dashboardRoutePaths.chats);
	};

	const handleSend = () => {
		const content = draft;
		if (!content.trim()) {
			return;
		}
		if (sessionId) {
			setCurrentDraft("");
			void sendMessage(content);
			return;
		}
		if (startingRef.current) {
			return;
		}
		startingRef.current = true;
		setStarting(true);
		setStartError(undefined);
		setCurrentDraft("");
		void startSessionWithMessage(content)
			.then((created) => {
				if (created) {
					pendingSessionIdRef.current = created.sessionId;
					void navigate(dashboardHrefs.chat(created.sessionId).slice(1), {
						replace: true,
					});
				}
			})
			.catch((cause) => {
				setDraftsBySession((current) => ({
					...current,
					[NEW_CHAT_DRAFT_KEY]: content,
				}));
				setStartError(cause instanceof Error ? cause.message : String(cause));
			})
			.finally(() => {
				startingRef.current = false;
				setStarting(false);
			});
	};

	const isHydratingCreated = Boolean(
		sessionId && sessionId === pendingSessionIdRef.current && !hydrated,
	);
	const loading = Boolean(sessionId) && !hydrated && !isHydratingCreated;
	const sessionMissing = Boolean(sessionId) && hydrated && !session;

	return (
		<DashboardChatsScreen
			activeSession={session}
			loading={loading}
			sessionMissing={sessionMissing}
			items={sessionId ? items : []}
			typing={sessionId ? typing : false}
			expandedToolIds={[]}
			draft={draft}
			composerDisabled={starting}
			error={startError ?? threadError ?? sessionsError}
			onNewConversation={handleNewConversation}
			onDraftChange={setCurrentDraft}
			onSend={handleSend}
			onStop={() => {
				void cancel();
			}}
		/>
	);
};

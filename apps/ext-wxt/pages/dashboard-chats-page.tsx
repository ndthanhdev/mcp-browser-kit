import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { DashboardChatsScreen } from "@/components/screens/dashboard-chats-screen";
import { useAgentThread } from "@/hooks/use-agent";
import { useDashboardOutletContext } from "@/routes/dashboard-layout";
import { dashboardHrefs } from "@/routes/dashboard-paths";

/** Interactive Dashboard chat thread page backed by persistent agent sessions. */
export const DashboardChatsPage = () => {
	const { sessionId } = useParams();
	const navigate = useNavigate();
	const { sessions, sessionsError, createSession } =
		useDashboardOutletContext();
	const {
		session,
		items,
		typing,
		error: threadError,
		sendMessage,
		cancel,
	} = useAgentThread(sessionId);
	const [draftsBySession, setDraftsBySession] = useState<
		Record<string, string>
	>({});
	const draft = sessionId ? (draftsBySession[sessionId] ?? "") : "";

	// When landing on `/chats` with existing history, select the newest chat
	// without auto-creating an empty session.
	useEffect(() => {
		if (sessionId || !sessions || sessions.length === 0) {
			return;
		}
		const newest = [
			...sessions,
		].sort((a, b) => b.updatedAt - a.updatedAt)[0];
		if (newest) {
			void navigate(dashboardHrefs.chat(newest.sessionId).slice(1), {
				replace: true,
			});
		}
	}, [
		sessionId,
		sessions,
		navigate,
	]);

	const setCurrentDraft = (next: string) => {
		if (!sessionId) {
			return;
		}
		setDraftsBySession((current) => ({
			...current,
			[sessionId]: next,
		}));
	};

	const handleNewConversation = () => {
		void createSession().then((created) =>
			navigate(dashboardHrefs.chat(created.sessionId).slice(1)),
		);
	};

	return (
		<DashboardChatsScreen
			activeSession={sessionId ? session : undefined}
			hasSessions={(sessions?.length ?? 0) > 0}
			items={sessionId ? items : []}
			typing={sessionId ? typing : false}
			expandedToolIds={[]}
			draft={draft}
			error={threadError ?? sessionsError}
			onNewConversation={handleNewConversation}
			onDraftChange={setCurrentDraft}
			onSend={() => {
				const content = draft;
				setCurrentDraft("");
				void sendMessage(content);
			}}
			onStop={() => {
				void cancel();
			}}
		/>
	);
};

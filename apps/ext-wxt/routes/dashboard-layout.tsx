import type { AgentSession } from "@mcp-browser-kit/core-extension";
import Box from "@mui/material/Box";
import { useEffect, useState } from "react";
import {
	Outlet,
	useLocation,
	useNavigate,
	useOutletContext,
	useParams,
} from "react-router";
import { ConversationSearchDialog } from "@/components/fragments/conversation-search-dialog";
import {
	type DashboardSection,
	DashboardShell,
} from "@/components/screens/dashboard-shell";
import { useAgentSessions } from "@/hooks/use-agent";
import { dashboardHrefs, dashboardRoutePaths } from "@/routes/dashboard-paths";

export interface DashboardOutletContext {
	sessions: AgentSession[] | undefined;
	sessionsError: string | undefined;
	createSession: () => Promise<AgentSession>;
	deleteSession: (sessionId: string) => Promise<void>;
}

/** Shared session state provided by {@link DashboardLayout} to child routes. */
export const useDashboardOutletContext = () =>
	useOutletContext<DashboardOutletContext>();

/** Full-viewport dashboard shell every dashboard route renders inside. */
export const DashboardLayout = () => {
	const { pathname } = useLocation();
	const { sessionId } = useParams();
	const navigate = useNavigate();
	const {
		sessions,
		error: sessionsError,
		createSession,
		deleteSession,
	} = useAgentSessions();
	const [collapsed, setCollapsed] = useState(false);
	const [searchOpen, setSearchOpen] = useState(false);

	const activeSection: DashboardSection = pathname.startsWith(
		dashboardRoutePaths.settings,
	)
		? "settings"
		: pathname.startsWith(dashboardRoutePaths.more) ||
				pathname.startsWith(dashboardRoutePaths.logs)
			? "more"
			: "chats";

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
				event.preventDefault();
				setSearchOpen((current) => !current);
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => {
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, []);

	const handleNewConversation = () => {
		setSearchOpen(false);
		void createSession().then((created) =>
			navigate(dashboardHrefs.chat(created.sessionId).slice(1)),
		);
	};

	const handleDeleteSession = (id: string) => {
		const remaining = [
			...(sessions ?? []),
		]
			.filter((item) => item.sessionId !== id)
			.sort((a, b) => b.updatedAt - a.updatedAt);

		void deleteSession(id).then(() => {
			if (id !== sessionId) {
				return;
			}
			const next = remaining[0];
			void navigate(
				next
					? dashboardHrefs.chat(next.sessionId).slice(1)
					: dashboardRoutePaths.chats,
				{
					replace: true,
				},
			);
		});
	};

	const handleSelectSession = (id: string) => {
		setSearchOpen(false);
		void navigate(dashboardHrefs.chat(id).slice(1));
	};

	const outletContext: DashboardOutletContext = {
		sessions,
		sessionsError,
		createSession,
		deleteSession,
	};

	return (
		<Box
			sx={{
				height: "100vh",
				display: "flex",
				flexDirection: "column",
				overflow: "hidden",
			}}
		>
			<DashboardShell
				activeSection={activeSection}
				sessions={sessions ?? []}
				activeSessionId={sessionId}
				collapsed={collapsed}
				homeHref={dashboardHrefs.chats}
				moreHref={dashboardHrefs.more}
				settingsHref={dashboardHrefs.settings}
				hrefForSession={dashboardHrefs.chat}
				onToggleCollapsed={() => setCollapsed((current) => !current)}
				onOpenSearch={() => setSearchOpen(true)}
				onNewConversation={handleNewConversation}
				onDeleteSession={handleDeleteSession}
			>
				<Outlet context={outletContext} />
			</DashboardShell>

			<ConversationSearchDialog
				open={searchOpen}
				sessions={sessions ?? []}
				activeSessionId={sessionId}
				onClose={() => setSearchOpen(false)}
				onSelectSession={handleSelectSession}
				onNewConversation={handleNewConversation}
			/>
		</Box>
	);
};

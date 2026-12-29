import type { AgentSession } from "@mcp-browser-kit/core-extension";
import AddIcon from "@mui/icons-material/Add";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";
import ViewSidebarOutlinedIcon from "@mui/icons-material/ViewSidebarOutlined";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { type ReactNode, useEffect, useRef } from "react";
import { BrandIcon } from "@/components/elements/brand-icon";
import { SessionListItem } from "@/components/fragments/session-list-item";

export type DashboardSection = "chats" | "more" | "settings";

export interface DashboardShellProps {
	activeSection: DashboardSection;
	sessions: AgentSession[];
	activeSessionId?: string;
	collapsed: boolean;
	homeHref: string;
	moreHref: string;
	settingsHref: string;
	hrefForSession: (sessionId: string) => string;
	onToggleCollapsed: () => void;
	onOpenSearch: () => void;
	onNewConversation: () => void;
	onDeleteSession: (sessionId: string) => void;
	children: ReactNode;
}

const EXPANDED_SIDEBAR_WIDTH = 308;
const COLLAPSED_SIDEBAR_WIDTH = 56;

const BRAND_ICON_SX = {
	fontSize: 28,
} as const;

const ACTION_ICON_SX = {
	fontSize: 22,
} as const;

const SIDEBAR_LABEL_SX = {
	fontSize: "1rem",
} as const;

const SETTINGS_FOOTER_SHADOW_SX = (theme: {
	vars?: {
		palette: {
			text: {
				primary: string;
			};
			background: {
				paper: string;
			};
		};
	};
	palette: {
		text: {
			primary: string;
		};
		background: {
			paper: string;
		};
	};
}) => {
	const textPrimary =
		theme.vars?.palette.text.primary ?? theme.palette.text.primary;
	const paperBg =
		theme.vars?.palette.background.paper ?? theme.palette.background.paper;
	return {
		position: "relative",
		zIndex: 1,
		bgcolor: "background.paper",
		boxShadow: `0 -6px 16px -6px color-mix(in srgb, ${textPrimary} 14%, transparent)`,
		"&::before": {
			content: '""',
			position: "absolute",
			left: 0,
			right: 0,
			bottom: "100%",
			height: 16,
			pointerEvents: "none",
			background: `linear-gradient(to top, ${paperBg}, transparent)`,
		},
	};
};

/**
 * Top-level Dashboard chrome with a unified collapsible left sidebar:
 * `<icon + brand> --- <search> <collapse>`, `<+ New chat>`, `<divider>`,
 * `<history (flex: 1)>`, and bottom-pinned `<Settings>`.
 */
export const DashboardShell = ({
	activeSection,
	sessions,
	activeSessionId,
	collapsed,
	homeHref,
	moreHref,
	settingsHref,
	hrefForSession,
	onToggleCollapsed,
	onOpenSearch,
	onNewConversation,
	onDeleteSession,
	children,
}: DashboardShellProps) => {
	const historyRef = useRef<HTMLDivElement>(null);
	const sortedSessions = [
		...sessions,
	].sort((a, b) => b.updatedAt - a.updatedAt);
	const hasActiveSession =
		activeSection === "chats" &&
		Boolean(activeSessionId) &&
		sessions.some((session) => session.sessionId === activeSessionId);

	useEffect(() => {
		if (collapsed || !hasActiveSession || !activeSessionId) {
			return;
		}
		const selected = historyRef.current?.querySelector<HTMLElement>(
			'[aria-current="page"]',
		);
		if (typeof selected?.scrollIntoView === "function") {
			const reducedMotion = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			selected.scrollIntoView({
				block: "nearest",
				behavior: reducedMotion ? "auto" : "smooth",
			});
		}
	}, [
		collapsed,
		hasActiveSession,
		activeSessionId,
	]);

	return (
		<Box
			sx={{
				display: "flex",
				width: "100%",
				height: "100%",
				minHeight: 0,
				overflow: "hidden",
				bgcolor: "background.default",
			}}
		>
			<Box
				component="nav"
				aria-label="Dashboard navigation"
				sx={(theme) => ({
					width: collapsed ? COLLAPSED_SIDEBAR_WIDTH : EXPANDED_SIDEBAR_WIDTH,
					flexShrink: 0,
					display: "flex",
					flexDirection: "column",
					minHeight: 0,
					bgcolor: "background.paper",
					transition: theme.transitions.create("width", {
						duration: theme.transitions.duration.shorter,
					}),
				})}
			>
				{collapsed ? (
					<>
						<Stack
							spacing={0.5}
							sx={{
								pt: 1,
								pb: 2,
								alignItems: "center",
							}}
						>
							<Tooltip title="Expand sidebar" placement="right">
								<IconButton
									size="small"
									aria-label="Expand sidebar"
									onClick={onToggleCollapsed}
									sx={(theme) => ({
										position: "relative",
										width: 38,
										height: 38,
										"& .sidebar-brand-icon": {
											opacity: 1,
											transition: theme.transitions.create("opacity", {
												duration: theme.transitions.duration.shortest,
											}),
										},
										"& .sidebar-expand-icon": {
											position: "absolute",
											opacity: 0,
											transition: theme.transitions.create("opacity", {
												duration: theme.transitions.duration.shortest,
											}),
										},
										"&:hover .sidebar-brand-icon, &:focus-visible .sidebar-brand-icon":
											{
												opacity: 0,
											},
										"&:hover .sidebar-expand-icon, &:focus-visible .sidebar-expand-icon":
											{
												opacity: 1,
											},
									})}
								>
									<BrandIcon
										className="sidebar-brand-icon"
										sx={BRAND_ICON_SX}
									/>
									<ViewSidebarOutlinedIcon
										className="sidebar-expand-icon"
										sx={ACTION_ICON_SX}
									/>
								</IconButton>
							</Tooltip>
							<Tooltip title="Search conversations (⌘K)" placement="right">
								<IconButton
									size="small"
									aria-label="Search conversations"
									onClick={onOpenSearch}
								>
									<SearchIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>
							<Tooltip title="New chat" placement="right">
								<IconButton
									size="small"
									aria-label="New chat"
									onClick={onNewConversation}
								>
									<AddIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>
							<Tooltip title="More" placement="right">
								<IconButton
									size="small"
									component="a"
									href={moreHref}
									aria-label="More"
									color={activeSection === "more" ? "primary" : "default"}
								>
									<MoreHorizIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>
						</Stack>

						<Box
							sx={{
								flex: 1,
							}}
						/>

						<Box
							sx={(theme) => ({
								...SETTINGS_FOOTER_SHADOW_SX(theme),
								py: 1,
								display: "flex",
								justifyContent: "center",
							})}
						>
							<Tooltip title="Settings" placement="right">
								<IconButton
									size="small"
									component="a"
									href={settingsHref}
									aria-label="Settings"
									color={activeSection === "settings" ? "primary" : "default"}
								>
									<SettingsIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>
						</Box>
					</>
				) : (
					<>
						<Stack
							direction="row"
							spacing={0.5}
							sx={{
								pl: 3,
								pr: 1.5,
								py: 1,
								alignItems: "center",
							}}
						>
							<Box
								component="a"
								href={homeHref}
								aria-label="MCP Browser Kit"
								sx={{
									display: "flex",
									alignItems: "center",
									gap: 1,
									px: 1.5,
									py: 0.5,
									minWidth: 0,
									flexGrow: 1,
									borderRadius: 1,
									textDecoration: "none",
									color: "text.primary",
									"&:hover": {
										bgcolor: "action.hover",
									},
								}}
							>
								<BrandIcon
									sx={{
										...BRAND_ICON_SX,
										flexShrink: 0,
									}}
								/>
								<Typography
									variant="subtitle1"
									noWrap
									sx={{
										fontWeight: 600,
										fontSize: "1.0625rem",
									}}
								>
									MCP Browser Kit
								</Typography>
							</Box>

							<Tooltip title="Search conversations (⌘K)">
								<IconButton
									size="small"
									aria-label="Search conversations"
									onClick={onOpenSearch}
								>
									<SearchIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>

							<Tooltip title="Collapse sidebar">
								<IconButton
									size="small"
									aria-label="Collapse sidebar"
									onClick={onToggleCollapsed}
								>
									<ViewSidebarOutlinedIcon sx={ACTION_ICON_SX} />
								</IconButton>
							</Tooltip>
						</Stack>

						<Box
							sx={{
								pl: 3,
								pr: 1.5,
								pb: 2,
							}}
						>
							<ListItemButton
								dense
								onClick={onNewConversation}
								sx={{
									px: 1.5,
									borderRadius: 1,
									justifyContent: "flex-start",
								}}
							>
								<ListItemIcon
									sx={{
										minWidth: 32,
									}}
								>
									<AddIcon sx={ACTION_ICON_SX} />
								</ListItemIcon>
								<ListItemText
									primary="New chat"
									slotProps={{
										primary: {
											noWrap: true,
											sx: SIDEBAR_LABEL_SX,
										},
									}}
								/>
							</ListItemButton>
							<ListItemButton
								dense
								component="a"
								href={moreHref}
								selected={activeSection === "more"}
								sx={{
									px: 1.5,
									borderRadius: 1,
									justifyContent: "flex-start",
								}}
							>
								<ListItemIcon
									sx={{
										minWidth: 32,
									}}
								>
									<MoreHorizIcon sx={ACTION_ICON_SX} />
								</ListItemIcon>
								<ListItemText
									primary="More"
									slotProps={{
										primary: {
											noWrap: true,
											sx: SIDEBAR_LABEL_SX,
										},
									}}
								/>
							</ListItemButton>
						</Box>

						<Typography
							variant="body2"
							sx={{
								pl: 4.5,
								pr: 2,
								pb: 0.75,
								color: "text.disabled",
								fontWeight: 600,
								letterSpacing: "0.02em",
							}}
						>
							Threads
						</Typography>

						<Box
							ref={historyRef}
							sx={{
								flex: 1,
								minHeight: 0,
								overflowY: "auto",
							}}
						>
							{sortedSessions.length === 0 ? (
								<Box
									sx={{
										pl: 4.5,
										pr: 2,
										py: 3,
										textAlign: "center",
									}}
								>
									<Typography variant="body2" color="text.secondary">
										No chats yet
									</Typography>
								</Box>
							) : (
								<List
									dense
									disablePadding
									sx={{
										"& .MuiListItemButton-root": {
											pl: 4.5,
										},
										"& .MuiListItemText-primary": SIDEBAR_LABEL_SX,
									}}
								>
									{sortedSessions.map((session) => (
										<SessionListItem
											key={session.sessionId}
											session={session}
											selected={
												activeSection === "chats" &&
												session.sessionId === activeSessionId
											}
											href={hrefForSession(session.sessionId)}
											onDelete={() => onDeleteSession(session.sessionId)}
										/>
									))}
								</List>
							)}
						</Box>

						<List
							dense
							sx={(theme) => ({
								...SETTINGS_FOOTER_SHADOW_SX(theme),
								pl: 3,
								pr: 1.5,
								py: 1,
							})}
						>
							<ListItemButton
								component="a"
								href={settingsHref}
								selected={activeSection === "settings"}
								sx={{
									px: 1.5,
									borderRadius: 1,
									justifyContent: "flex-start",
								}}
							>
								<ListItemIcon
									sx={{
										minWidth: 32,
									}}
								>
									<SettingsIcon sx={ACTION_ICON_SX} />
								</ListItemIcon>
								<ListItemText
									primary="Settings"
									slotProps={{
										primary: {
											noWrap: true,
											sx: SIDEBAR_LABEL_SX,
										},
									}}
								/>
							</ListItemButton>
						</List>
					</>
				)}
			</Box>

			<Box
				component="main"
				sx={{
					flex: 1,
					minWidth: 0,
					minHeight: 0,
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
				}}
			>
				{children}
			</Box>
		</Box>
	);
};

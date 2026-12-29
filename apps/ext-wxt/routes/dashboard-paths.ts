/**
 * The dashboard's route vocabulary, in the two forms a hash router needs.
 *
 * {@link dashboardRoutePaths} are the patterns the router matches on.
 * {@link dashboardHrefs} are fragment-prefixed anchor targets so components in
 * `components/` stay free of any router import.
 */

export const dashboardRoutePaths = {
	chats: "/chats",
	chat: "/chats/:sessionId",
	more: "/more",
	logs: "/logs",
	settings: "/settings",
	settingsCategory: "/settings/:category",
} as const;

export const dashboardHrefs = {
	chats: "#/chats",
	chat: (sessionId: string) => `#/chats/${sessionId}`,
	more: "#/more",
	logs: "#/logs",
	settings: "#/settings/provider",
	settingsCategory: (category: string) => `#/settings/${category}`,
};

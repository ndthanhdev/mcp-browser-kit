import "core-js/proposals";
import {
	BrowserDriverOutputPort,
	FeatureFlagsOutputPort,
} from "@mcp-browser-kit/core-extension";
import {
	AgentPortGate,
	ExtensionDrivingAgentRpc,
} from "@mcp-browser-kit/extension-driving-agent-rpc";
import { composeAgentContainer } from "@/utils/compose-agent-container";
import {
	isOpenDashboardMessage,
	openDashboardTab,
} from "@/utils/open-dashboard";
import {
	registerSidepanelVisibility,
	type SidepanelVisibilityBrowser,
} from "@/utils/sidepanel-visibility";

/**
 * Handles Dashboard open requests from the sidepanel so closing or hiding the
 * sidepanel cannot interrupt tab activation or window focusing.
 */
const registerDashboardOpenListener = () => {
	browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
		if (!isOpenDashboardMessage(message)) {
			return;
		}
		void openDashboardTab(message.hash).catch((error: unknown) => {
			console.error("Failed to open the dashboard tab", error);
		});
		sendResponse({
			ok: true,
		});
	});
};

/**
 * Compose the extension hexagon and expose the agent to the sidepanel.
 *
 * The agent lives here because the background is the only context that owns
 * the browser driver and survives tab navigation and the sidepanel closing.
 */
const startAgent = async (gate: AgentPortGate) => {
	const container = composeAgentContainer(
		import.meta.env.MANIFEST_VERSION === 3 ? 3 : 2,
	);

	const featureFlags = container.get<FeatureFlagsOutputPort>(
		FeatureFlagsOutputPort,
	);
	await featureFlags.start();

	if (!(await featureFlags.getBooleanValue("browser-agent"))) {
		gate.refuse();
		return;
	}

	// Content-script tool calls fail with "MessageChannel not initialized"
	// until this runs.
	container.get<BrowserDriverOutputPort>(BrowserDriverOutputPort).linkRpc();
	container.get<ExtensionDrivingAgentRpc>(ExtensionDrivingAgentRpc).start(gate);
};

/**
 * `type: "module"` makes `import()` available in the MV3 service worker, so the
 * LLM provider packages load lazily instead of being re-parsed on every wake.
 * The Firefox MV2 build is a classic script; WXT inlines it there instead.
 */
export default defineBackground({
	type: "module",
	main() {
		registerSidepanelVisibility(browser as SidepanelVisibilityBrowser);
		registerDashboardOpenListener();

		// Must be constructed before any `await`: MV3 only delivers `onConnect`
		// to listeners registered during the worker's initial evaluation.
		const gate = new AgentPortGate();

		void startAgent(gate).catch((error: unknown) => {
			console.error("Failed to start the browser agent", error);
			gate.refuse();
		});
	},
});

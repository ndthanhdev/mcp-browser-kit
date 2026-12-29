import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import type { ReactNode } from "react";
import { createMbkTheme } from "./theme";
import { useScrollActivity } from "./use-scroll-activity";

const themes = {
	default: createMbkTheme("default"),
	reduced: createMbkTheme("reduced"),
};

/**
 * The single styling root for every extension page. Each entrypoint
 * (sidepanel today; popup or options later) wraps its tree in this so they all
 * share one brand theme and one baseline.
 *
 * The theme follows `prefers-reduced-motion`, swapping in the brand's reduced
 * motion timings when the user asks for less movement.
 *
 * Note there is deliberately no `InitColorSchemeScript`: MUI's flash-prevention
 * helper renders an inline `<script>`, which the MV3 content security policy
 * (`script-src 'self'`) blocks. Dark-mode users may see a brief light flash
 * while the page mounts.
 */
export const MbkThemeProvider = ({ children }: { children: ReactNode }) => {
	const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)", {
		noSsr: true,
	});
	useScrollActivity();

	return (
		<ThemeProvider
			theme={reducedMotion ? themes.reduced : themes.default}
			defaultMode="system"
			disableTransitionOnChange
		>
			<CssBaseline />
			{children}
		</ThemeProvider>
	);
};

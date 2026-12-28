#!/usr/bin/env -S yarn dlx tsx
import "zx/globals";
import {
	getComposeArgs,
	getComposeEnv,
	portlessBin,
	toGatewayRouteName,
} from "@mcp-browser-kit/scripts/utils/compose-env";
import { workDirs } from "@mcp-browser-kit/scripts/utils/work-dirs";

$.verbose = true;

const composeEnv = await getComposeEnv();
const composeArgs = await getComposeArgs();
const route = toGatewayRouteName(composeEnv.WORKTREE);

const result = await $({
	cwd: workDirs.path,
	nothrow: true,
	quiet: true,
})`${portlessBin} alias --remove ${route}`;

if (result.exitCode !== 0 && !result.stderr.includes("No alias found")) {
	throw new Error(`Could not remove the portless route ${route}`, {
		cause: result,
	});
}

await $({
	env: {
		...process.env,
		...composeEnv,
	},
})`docker compose ${composeArgs} down`;

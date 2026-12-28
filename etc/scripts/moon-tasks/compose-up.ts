#!/usr/bin/env -S yarn dlx tsx
import "zx/globals";
import {
	gatewayContainerPort,
	gatewayService,
	getComposeArgs,
	getComposeEnv,
	getComposeProject,
	portlessBin,
	toAppRouteName,
	toGatewayRouteName,
} from "@mcp-browser-kit/scripts/utils/compose-env";
import { workDirs } from "@mcp-browser-kit/scripts/utils/work-dirs";

$.verbose = true;

const composeEnv = await getComposeEnv();
const composeArgs = await getComposeArgs();
const compose = $({
	env: {
		...process.env,
		...composeEnv,
	},
});
const portless = $({
	cwd: workDirs.path,
});

await compose`docker compose ${composeArgs} up --build --detach --remove-orphans`;

// Docker picks a new loopback port whenever `gateway` is recreated, so the
// single wildcard parent route is re-registered with --force on every run.
const published = await compose({
	quiet: true,
})`docker compose ${composeArgs} port ${gatewayService} ${String(gatewayContainerPort)}`;
const port = published.stdout.trim().split(":").at(-1) ?? "";
const gatewayRoute = toGatewayRouteName(composeEnv.WORKTREE);

try {
	await portless`${portlessBin} alias ${gatewayRoute} ${port} --force`;
} catch (error) {
	throw new Error(
		`Could not register the portless route ${gatewayRoute}. Start the proxy with \`yarn portless proxy start --wildcard\` (or \`yarn portless service install --wildcard\` to start it at boot), then rerun.`,
		{
			cause: error,
		},
	);
}

const allServices = (
	await compose({
		quiet: true,
	})`docker compose ${composeArgs} config --services`
).stdout
	.trim()
	.split(/\s+/u)
	.filter((service) => service !== "install" && service !== gatewayService);

const urls = await Promise.all(
	allServices.map(async (service) => {
		const route = toAppRouteName(composeEnv.WORKTREE, service);
		const url = (
			await portless({
				quiet: true,
			})`${portlessBin} get ${route} --no-worktree`
		).stdout.trim();

		return `${service}: ${url}`;
	}),
);

const project = getComposeProject(composeEnv);
const composeFile = workDirs.etc.docker.compose.path;

console.log(
	[
		...urls,
		`shell: docker compose -f ${composeFile} -p ${project} exec evals bash`,
		"run evals (in the shell): moon run evals:eval",
		`logs: docker compose -f ${composeFile} -p ${project} logs -f`,
	].join("\n"),
);

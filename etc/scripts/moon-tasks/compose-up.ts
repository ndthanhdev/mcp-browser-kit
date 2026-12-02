#!/usr/bin/env -S yarn dlx tsx
import "zx/globals";
import {
	getComposeEnv,
	getComposeProject,
	PROMPTFOO_UI_PORT,
	STORYBOOK_PORT,
} from "@mcp-browser-kit/scripts/utils/compose-env";
import { workDirs } from "@mcp-browser-kit/scripts/utils/work-dirs";

$.verbose = true;

const composeEnv = await getComposeEnv();
const composeFile = workDirs.etc.docker.compose.path;
const compose = $({
	env: {
		...process.env,
		...composeEnv,
	},
});

await compose`docker compose -f ${composeFile} up --build --detach`;

const getUrl = async (
	service: string,
	containerPort: number,
): Promise<string> => {
	const published = await compose({
		quiet: true,
	})`docker compose -f ${composeFile} port ${service} ${String(containerPort)}`;
	const port = published.stdout.trim().split(":").at(-1) ?? "";

	return `http://127.0.0.1:${port}`;
};

const [promptfooUrl, storybookUrl] = await Promise.all([
	getUrl("prompt-evals", PROMPTFOO_UI_PORT),
	getUrl("storybook", STORYBOOK_PORT),
]);

const project = getComposeProject(composeEnv);

console.log(
	[
		`promptfoo UI: ${promptfooUrl}`,
		`storybook: ${storybookUrl}`,
		`shell: docker compose -f ${composeFile} -p ${project} exec prompt-evals bash`,
		"run evals (in the shell): moon run prompt-evals:eval",
		`logs: docker compose -f ${composeFile} -p ${project} logs -f`,
	].join("\n"),
);

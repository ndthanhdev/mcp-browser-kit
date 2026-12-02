#!/usr/bin/env -S yarn dlx tsx
/**
 * Validates a project's design tokens, then fails when its committed
 * `src/generated/` is out of date with them.
 *
 * Rebuilds into a scratch directory and compares it with the committed output,
 * rather than using `git diff`, so it also works without a git checkout.
 */
import "zx/globals";
import { getProjectRoot } from "@mcp-browser-kit/scripts/utils/get-envs";
import { pipeOutput } from "@mcp-browser-kit/scripts/utils/pipe-output";
import { compareSync } from "dir-compare";

$.verbose = true;

const projectRoot = getProjectRoot();
const generatedDir = path.join(projectRoot, "src", "generated");
const scratchDir = tmpdir("terrazzo-");

cd(projectRoot);

try {
	await pipeOutput($`yarn tz check`);
	await pipeOutput(
		$({
			env: {
				...process.env,
				// biome-ignore lint/style/useNamingConvention: environment variable
				TERRAZZO_OUT_DIR: scratchDir,
			},
		})`yarn tz build --quiet`,
	);

	const { same, diffSet = [] } = compareSync(scratchDir, generatedDir, {
		compareContent: true,
	});
	const relativeDir = path.relative(
		process.env.MOON_WORKSPACE_ROOT ?? projectRoot,
		generatedDir,
	);

	if (!same) {
		const stale = diffSet
			.filter((entry) => entry.state !== "equal")
			.map((entry) => entry.name1 ?? entry.name2);
		echo(chalk.red(`${relativeDir} is out of date (${stale.join(", ")}).`));
		echo(
			`Run \`moon run ${process.env.MOON_PROJECT_ID ?? "<project>"}:terrazzo-build\` and commit the result.`,
		);
		process.exitCode = 1;
	} else {
		echo(`${relativeDir} is up to date.`);
	}
} finally {
	await fs.remove(scratchDir);
}

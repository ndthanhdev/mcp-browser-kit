/**
 * Fails when `src/generated/` is out of date with `tokens/`.
 *
 * Rebuilds into a scratch directory and compares it byte for byte with the
 * committed output. Deliberately avoids `git diff` so it also works in CI
 * environments without a git checkout.
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const projectRoot = path.resolve(import.meta.dirname, "..");
const committedDir = path.join(projectRoot, "src", "generated");
const scratchDir = mkdtempSync(path.join(tmpdir(), "branding-"));

const listFiles = (dir: string) => readdirSync(dir).sort();

try {
	execFileSync(
		"yarn",
		[
			"tz",
			"build",
			"--quiet",
		],
		{
			cwd: projectRoot,
			env: {
				...process.env,
				// biome-ignore lint/style/useNamingConvention: environment variable
				BRANDING_OUT_DIR: scratchDir,
			},
			stdio: "inherit",
		},
	);

	const expected = listFiles(scratchDir);
	const actual = listFiles(committedDir);
	const stale = [
		...new Set([
			...expected,
			...actual,
		]),
	].filter((file) => {
		if (!(expected.includes(file) && actual.includes(file))) {
			return true;
		}
		return !readFileSync(path.join(scratchDir, file)).equals(
			readFileSync(path.join(committedDir, file)),
		);
	});

	if (stale.length > 0) {
		console.error(
			`packages/branding/src/generated is out of date (${stale.join(", ")}).\nRun \`moon run branding:tokens-build\` and commit the result.`,
		);
		process.exitCode = 1;
	} else {
		console.log("packages/branding/src/generated is up to date.");
	}
} finally {
	rmSync(scratchDir, {
		recursive: true,
		force: true,
	});
}

import "zx/globals";
import os from "node:os";
import path from "node:path";
import { parseEnv } from "node:util";
import fse from "fs-extra";
import { workDirs } from "./work-dirs";

/** Prefix of compose project names and last label of portless routes. */
export const projectName = "mbk";

/** Single gateway service in etc/docker/docker-compose.yml that portless routes to. */
export const gatewayService = "gateway";
export const gatewayContainerPort = 80;

/** Path to the workspace-pinned portless CLI binary. */
export const portlessBin = path.join(
	workDirs.path,
	"node_modules/.bin/portless",
);

/** Variables etc/docker/docker-compose.yml reads beyond root `.env`. */
export interface ComposeEnv {
	/** Absolute path of this checkout; compose mounts it at the same path. */
	// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
	WORKSPACE_DIR: string;
	/**
	 * Absolute path of the repository's shared `.git`. A linked worktree's `.git`
	 * file points into it, so compose mounts it at the same path.
	 */
	// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
	GIT_COMMON_DIR: string;
	/** Host moon home (~/.moon) shared with containers for cached WASM plugins. */
	// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
	MOON_HOME_DIR: string;
	// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
	WORKTREE: string;
}

const readEnvFile = async (file: string): Promise<Record<string, string>> =>
	(await fse.pathExists(file))
		? (parseEnv(await fse.readFile(file, "utf8")) as Record<string, string>)
		: {};

const toLabel = (value: string): string =>
	value
		.toLowerCase()
		.replaceAll(/[^a-z\d-]+/gu, "-")
		.replaceAll(/^-+|-+$/gu, "");

/** `main` in the main checkout; the linked worktree's folder name otherwise. */
export const getWorktreeName = async (directory: string): Promise<string> => {
	const git = $({
		cwd: directory,
		quiet: true,
	});
	const outputs = await Promise.all([
		git`git rev-parse --path-format=absolute --git-dir`,
		git`git rev-parse --path-format=absolute --git-common-dir`,
		git`git rev-parse --show-toplevel`,
	]);
	const [gitDirectory, commonDirectory, topLevel] = outputs.map((output) =>
		output.stdout.trim(),
	);

	if (gitDirectory === commonDirectory) {
		return "main";
	}

	return toLabel(path.basename(topLevel));
};

/** Compose project of this worktree, matching `name:` in docker-compose.yml. */
export const getComposeProject = (env: ComposeEnv): string =>
	`${projectName}-${env.WORKTREE}`;

/** portless wildcard parent route for a worktree's compose gateway: `main.mbk`, or `bk.mbk`. */
export const toGatewayRouteName = (worktree: string): string =>
	[
		worktree,
		projectName,
	].join(".");

/** portless route for an app: `storybook.main.mbk`, or `storybook.bk.mbk` in worktree `bk`. */
export const toAppRouteName = (worktree: string, app: string): string =>
	[
		app,
		worktree,
		projectName,
	].join(".");

/** Base `docker compose` args pointing at etc/docker/docker-compose.yml and root `.env` if present. */
export const getComposeArgs = async (
	directory = workDirs.path,
): Promise<string[]> => {
	const envFile = path.join(directory, ".env");
	const envArgs = (await fse.pathExists(envFile))
		? [
				"--env-file",
				envFile,
			]
		: [];

	return [
		...envArgs,
		"-f",
		workDirs.etc.docker.compose.path,
	];
};

const getGitCommonDirectory = async (directory: string): Promise<string> => {
	const output = await $({
		cwd: directory,
		quiet: true,
	})`git rev-parse --path-format=absolute --git-common-dir`;

	return output.stdout.trim();
};

/**
 * Resolves WORKSPACE_DIR, GIT_COMMON_DIR, and WORKTREE (from the shell
 * environment, then root `.env`, then the worktree itself). Other root `.env`
 * variables are loaded natively by Docker Compose via `--env-file`.
 */
export const getComposeEnv = async (
	directory = workDirs.path,
): Promise<ComposeEnv> => {
	const fileEnv = await readEnvFile(path.join(directory, ".env"));
	const override = process.env.WORKTREE || fileEnv.WORKTREE || undefined;
	const worktree = override
		? toLabel(override)
		: await getWorktreeName(directory);

	if (!worktree) {
		throw new Error(
			`WORKTREE must contain letters or digits, got "${override ?? ""}"`,
		);
	}

	const moonHomeDir = path.join(os.homedir(), ".moon");
	await fse.ensureDir(moonHomeDir);

	return {
		// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
		WORKSPACE_DIR: directory,
		// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
		GIT_COMMON_DIR: await getGitCommonDirectory(directory),
		// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
		MOON_HOME_DIR: moonHomeDir,
		// biome-ignore lint/style/useNamingConvention: environment variable read by docker compose.
		WORKTREE: worktree,
	};
};

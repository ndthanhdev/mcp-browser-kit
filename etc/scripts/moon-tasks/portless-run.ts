#!/usr/bin/env -S yarn dlx tsx
import "zx/globals";
import { createServer } from "node:net";
import {
	getComposeEnv,
	portlessBin,
	toAppRouteName,
} from "../utils/compose-env";

// Runs a host process behind a portless route named like the compose
// services' routes: https://<app>.main.mbk.localhost in the main checkout,
// https://<app>.<worktree>.mbk.localhost in a linked worktree. `{port}` in the
// command becomes the free port the process must listen on.
//
//   portless-run.ts <app> <command...>
const [app, ...command] = process.argv.slice(2);

if (!app || command.length === 0) {
	throw new Error(
		"Usage: portless-run.ts <app> <command...>, with {port} where the command takes its port",
	);
}

const getFreePort = (): Promise<number> =>
	new Promise((resolve, reject) => {
		const server = createServer();
		server.on("error", reject);
		server.listen(0, "127.0.0.1", () => {
			const address = server.address();
			server.close(() => {
				if (address && typeof address === "object") {
					resolve(address.port);
				} else {
					reject(new Error("Could not find a free port"));
				}
			});
		});
	});

const composeEnv = await getComposeEnv();
const route = toAppRouteName(composeEnv.WORKTREE, app);
const port = String(await getFreePort());

// portless removes the route when the command exits. Without a running proxy
// it prints how to start one (`yarn portless proxy start`).
const result = await $({
	nothrow: true,
	stdio: "inherit",
})`${portlessBin} ${route} --app-port ${port} -- ${command.map((word) => word.replaceAll("{port}", port))}`;

process.exitCode = result.exitCode ?? 1;

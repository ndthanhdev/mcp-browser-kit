#!/usr/bin/env -S yarn dlx tsx
import "zx/globals";
import { runEvals } from "../utils/evals";

$.verbose = true;

await runEvals();

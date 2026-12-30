#!/usr/bin/env node

/** ==============================================================
 * 🐶 Prepare
 * ---------------------------------------------------------------
 * Runs after `npm clean-install` and `npm install`: sets the commit
 * template with `vk git:setup`, then patches TypeDoc for minimatch
 * 11. Outside a git repo, such as a Docker build, it skips git.
 *
 * HOW TO RUN:
 *   npm run prepare
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { applyTypedocMinimatch11Patch } from "./deps/typedoc/apply-minimatch11-patch.mjs";
import { logSkip, run } from "./lib/tool-lib.mjs";

let inGit = true;
try {
  run("git rev-parse --git-dir", { inherit: false });
} catch {
  inGit = false;
}

if (inGit) {
  run("npx --no -- vk git:setup");
} else {
  logSkip("No git repo here, so there is no commit template to set.");
}
applyTypedocMinimatch11Patch();

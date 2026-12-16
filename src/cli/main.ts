#!/usr/bin/env node
/** ==============================================================
 * 🧰 Init CLI entry
 * ---------------------------------------------------------------
 * The `bin` of this package. Starts a new project from the
 * template, asking a few questions on the way.
 *
 * HOW TO RUN:
 *   npx @itsaorg/ts-blueprint init my-lib
 *   npx @itsaorg/ts-blueprint init my-lib --yes --dry-run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { run } from "./run.js";

process.exitCode = await run(process.argv.slice(2));

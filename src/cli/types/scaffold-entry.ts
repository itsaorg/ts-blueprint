/** ==============================================================
 * 📄 Scaffold entry
 * ---------------------------------------------------------------
 * One line of the init report: a relative path and its outcome.
 *
 * HOW TO RUN:
 *   import type { ScaffoldEntry } from "./types/scaffold-entry.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { FileOutcome } from "./file-outcome.js";

/**
 * One file in the init report.
 *
 * @example
 * ```ts
 * const entry: ScaffoldEntry = { path: "README.md", outcome: "created" };
 * ```
 */
export interface ScaffoldEntry {
  /** Path relative to the project folder, with `/` separators. */
  readonly path: string;
  /** What happened, or would happen in a dry run. */
  readonly outcome: FileOutcome;
}

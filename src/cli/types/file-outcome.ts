/** ==============================================================
 * 🧾 File outcome
 * ---------------------------------------------------------------
 * What the init CLI did, or would do, with one template file.
 *
 * HOW TO RUN:
 *   import type { FileOutcome } from "./types/file-outcome.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * What happened to one file:
 *
 * - `created`: the file was missing and was written.
 * - `unchanged`: the file already matched, so nothing was written.
 * - `kept`: the file differs from the template and was left alone.
 * - `overwritten`: the file differed and `--force` replaced it.
 * - `updated`: a project file (`package.json`) got the new identity.
 *
 * @example
 * ```ts
 * const outcome: FileOutcome = "unchanged";
 * ```
 */
export type FileOutcome = "created" | "unchanged" | "kept" | "overwritten" | "updated";

/** ==============================================================
 * ⚙️ Scaffold options
 * ---------------------------------------------------------------
 * Inputs for one scaffold run: where the template is, where the
 * project goes, who it belongs to, and how careful to be.
 *
 * HOW TO RUN:
 *   import type { ScaffoldOptions } from "./types/scaffold-options.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { BlueprintOption } from "./blueprint-option.js";
import type { ProjectIdentity } from "./project-identity.js";

/**
 * Inputs for {@link scaffold}.
 *
 * @example
 * ```ts
 * const options: ScaffoldOptions = {
 *   sourceDir: "/tmp/ts-blueprint",
 *   targetDir: "./my-lib",
 *   identity,
 *   force: false,
 *   dryRun: false,
 * };
 * ```
 */
export interface ScaffoldOptions {
  /** Folder that holds the template files (a clone of the template repo). */
  readonly sourceDir: string;
  /** Folder the project is written to. Created when missing. */
  readonly targetDir: string;
  /** The new project's identity. */
  readonly identity: ProjectIdentity;
  /** Replace files that differ from the template. */
  readonly force: boolean;
  /** Report the plan without writing anything. */
  readonly dryRun: boolean;
  /** The template's init options. Empty or missing when it has none. */
  readonly options?: readonly BlueprintOption[];
  /** The chosen answer for each option, by name. */
  readonly choices?: Readonly<Record<string, string>>;
}

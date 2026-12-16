/** ==============================================================
 * 🎚️ Blueprint option
 * ---------------------------------------------------------------
 * One init question a template declares in its `package.json`
 * under `blueprint.options`, with the files each answer changes.
 *
 * HOW TO RUN:
 *   import type { BlueprintOption } from "./types/blueprint-option.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * A question the init CLI asks for one template. The chosen answer
 * copies the overlay files under `.blueprint/<name>/<choice>/` over
 * the base files, and leaves out the paths listed in `remove`.
 *
 * @example
 * ```ts
 * const mode: BlueprintOption = {
 *   name: "mode",
 *   question: "Static export or Next.js server?",
 *   choices: ["static", "server"],
 *   default: "static",
 *   remove: { server: ["src/app/analytics/"] },
 * };
 * ```
 */
export interface BlueprintOption {
  /** The option name, also the `--<name>` flag. Kebab-case. */
  readonly name: string;
  /** The question shown in the prompt. */
  readonly question: string;
  /** The allowed answers. */
  readonly choices: readonly string[];
  /** The answer `--yes` and an empty reply take. One of `choices`. */
  readonly default: string;
  /** Per choice, paths (a trailing `/` means a folder) not copied. */
  readonly remove: Readonly<Record<string, readonly string[]>>;
}

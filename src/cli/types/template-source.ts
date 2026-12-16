/** ==============================================================
 * 🧬 Template source
 * ---------------------------------------------------------------
 * Which template this CLI copies: its package name, its version
 * and the git URL it is cloned from.
 *
 * HOW TO RUN:
 *   import type { TemplateSource } from "./types/template-source.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { BlueprintOption } from "./blueprint-option.js";

/**
 * The template the CLI ships with.
 *
 * @example
 * ```ts
 * const source: TemplateSource = {
 *   name: "@itsaorg/ts-blueprint",
 *   version: "1.1.0",
 *   cloneUrl: "https://github.com/itsaorg/ts-blueprint.git",
 *   options: [],
 * };
 * ```
 */
export interface TemplateSource {
  /** The template's npm package name. */
  readonly name: string;
  /** The template version; the CLI copies tag `v<version>`. */
  readonly version: string;
  /** HTTPS clone URL of the template repository. */
  readonly cloneUrl: string;
  /** The template's own init questions, from `blueprint.options`. */
  readonly options: readonly BlueprintOption[];
}

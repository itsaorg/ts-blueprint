/** ==============================================================
 * 🎛️ CLI arguments
 * ---------------------------------------------------------------
 * The parsed command line of the init CLI.
 *
 * HOW TO RUN:
 *   import type { CliArgs } from "./types/cli-args.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * The parsed command line. Unset strings are `undefined`, so a prompt
 * or a default fills them.
 *
 * @example
 * ```ts
 * const args: CliArgs = parseCliArgs(["init", "my-lib", "--yes"]);
 * ```
 */
export interface CliArgs {
  /** `init`, `help` or `version`. */
  readonly command: "init" | "help" | "version";
  /** Project folder. */
  readonly dir: string | undefined;
  /** Package name. */
  readonly name: string | undefined;
  /** Package description. */
  readonly description: string | undefined;
  /** Author display name. */
  readonly author: string | undefined;
  /** GitHub `owner/repo`. */
  readonly repo: string | undefined;
  /** Git ref (tag or branch) of the template to copy. */
  readonly ref: string | undefined;
  /** A local template folder to copy instead of cloning. */
  readonly source: string | undefined;
  /** Accept every default without asking. */
  readonly yes: boolean;
  /** Replace files that differ from the template. */
  readonly force: boolean;
  /** Show the plan and write nothing. */
  readonly dryRun: boolean;
  /** Run `git init` and the first commit when the folder has no repo. */
  readonly git: boolean;
  /** Run `npm run setup` at the end. */
  readonly install: boolean;
  /** Answers to the template's own options, by option name. */
  readonly choices: Readonly<Record<string, string | undefined>>;
}

/** ==============================================================
 * 🪪 Project identity
 * ---------------------------------------------------------------
 * The answers that turn a copied template into the user's own
 * project: package name, description, author and GitHub repo.
 *
 * HOW TO RUN:
 *   import type { ProjectIdentity } from "./types/project-identity.js";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * The answers that make a scaffolded folder the user's own project.
 *
 * @example
 * ```ts
 * const identity: ProjectIdentity = {
 *   name: "@acme/my-lib",
 *   description: "My library",
 *   author: "Ada Lovelace",
 *   repo: "acme/my-lib",
 * };
 * ```
 */
export interface ProjectIdentity {
  /** npm package name, for example `my-lib` or `@acme/my-lib`. */
  readonly name: string;
  /** One-line description for `package.json`. */
  readonly description: string;
  /** Author display name. */
  readonly author: string;
  /** GitHub `owner/repo`, used for repository, bugs and homepage links. */
  readonly repo: string;
}

#!/usr/bin/env node
/** ==============================================================
 * ✅ Review and merge a pull request
 * ---------------------------------------------------------------
 * Submits a review from a Markdown file, then merges the pull
 * request through its Git Flow finish script. The review is an
 * approval; when GitHub refuses to let the author approve their
 * own pull request, it is posted as a comment review instead.
 * Then it switches to the PR's head branch and runs
 * `gf:<feature|bugfix|hotfix>:finish -- --allow-unapproved
 * --pr <n> --merge`, adding `--admin` when asked, so branch
 * protection that wants an approving review is bypassed only on
 * purpose. `--no-merge` stops after the review, and `--dry-run`
 * prints the steps and changes nothing.
 *
 * HOW TO RUN:
 *   npm run gh:pr:review:merge -- 93 --body-file .git/review.md
 *   npm run gh:pr:review:merge -- 93 --body-file .git/review.md --admin
 *   npm run gh:pr:review:merge -- 93 --body-file .git/review.md --dry-run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `gh:pr:review:merge` — review, approve and merge a PR.
 *
 * @module gh-pr-review-merge
 *
 * @example
 * //   npm run gh:pr:review:merge -- 93 --body-file .git/review.md --admin
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logInfo,
  logOk,
  logSkip,
  repoRoot,
} from "../../../lib/tool-lib.mjs";

const USAGE =
  "Usage: npm run gh:pr:review:merge -- <n> --body-file <path> [--admin] [--no-merge] [--dry-run]";

/** Branch prefixes that have a finish script. */
const FINISH_KINDS = ["feature", "bugfix", "hotfix"];

/**
 * Reads the pull request number and flags from argv.
 *
 * @param {string[]} args - Arguments after `--`.
 * @returns {{ number: number, bodyFile: string, admin: boolean, merge: boolean, dryRun: boolean }} The parsed options.
 * @throws {Error} When the number or the body file is missing.
 */
export function parseArgs(args) {
  const number = Number.parseInt(args[0] ?? "", 10);
  const at = args.indexOf("--body-file");
  const bodyFile = at === -1 ? "" : (args[at + 1] ?? "");
  if (!Number.isInteger(number) || number < 1 || !bodyFile) {
    throw new Error(USAGE);
  }
  return {
    number,
    bodyFile,
    admin: args.includes("--admin"),
    merge: !args.includes("--no-merge"),
    dryRun: args.includes("--dry-run"),
  };
}

/**
 * Picks the Git Flow kind of a head branch.
 *
 * @param {string} branch - The PR head branch, such as `feature/94-x`.
 * @returns {string | null} `feature`, `bugfix` or `hotfix`, or `null` when none matches.
 */
export function finishKindFor(branch) {
  const kind = branch.split("/")[0] ?? "";
  return FINISH_KINDS.includes(kind) ? kind : null;
}

/**
 * Builds the finish script arguments.
 *
 * @param {number} number - The pull request number.
 * @param {boolean} admin - Whether to pass `--admin`.
 * @returns {string[]} Arguments for `gf:<kind>:finish`.
 */
export function finishArgs(number, admin) {
  return ["--allow-unapproved", ...(admin ? ["--admin"] : []), "--pr", String(number), "--merge"];
}

/**
 * Runs a command in the repository root.
 *
 * @param {string} bin - The program.
 * @param {string[]} args - Its arguments.
 * @param {boolean} [inherit] - Show the output live.
 * @returns {{ status: number | null, out: string }} The exit status and the captured output.
 */
function exec(bin, args, inherit = false) {
  const result = spawnSync(bin, args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"],
    shell: process.platform === "win32" && bin === "npm",
  });
  return { status: result.status, out: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim() };
}

/**
 * Reviews and merges the pull request named on argv.
 *
 * @returns {void}
 */
function main() {
  boxBanner("✅ review and merge");
  let options;
  try {
    options = parseArgs(forwardedArgs());
  } catch (error) {
    logError(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
  if (!existsSync(path.resolve(repoRoot, options.bodyFile))) {
    logError(`${options.bodyFile} does not exist.`);
    process.exit(1);
  }
  const view = exec("gh", [
    "pr",
    "view",
    String(options.number),
    "--json",
    "state,headRefName",
    "--jq",
    '.state + " " + .headRefName',
  ]);
  if (view.status !== 0) {
    logError(view.out || `Could not read pull request #${String(options.number)}.`);
    process.exit(1);
  }
  const [state = "", head = ""] = view.out.split(" ");
  if (state !== "OPEN") {
    logError(`Pull request #${String(options.number)} is ${state.toLowerCase()}, not open.`);
    process.exit(1);
  }
  const kind = finishKindFor(head);
  if (options.merge && !kind) {
    logError(
      `${head} is not a feature/, bugfix/ or hotfix/ branch. Merge it with its own finish script.`,
    );
    process.exit(1);
  }

  const review = ["pr", "review", String(options.number), "--body-file", options.bodyFile];
  logGo(`gh ${[...review, "--approve"].join(" ")}`);
  if (!options.dryRun) {
    const approved = exec("gh", [...review, "--approve"]);
    if (approved.status === 0) {
      logOk(`Approved #${String(options.number)}.`);
    } else if (/own pull request/i.test(approved.out)) {
      logInfo("GitHub does not let the author approve; posting a comment review instead.");
      const commented = exec("gh", [...review, "--comment"]);
      if (commented.status !== 0) {
        logError(commented.out);
        process.exit(1);
      }
      logOk(`Reviewed #${String(options.number)}.`);
    } else {
      logError(approved.out);
      process.exit(1);
    }
  }

  if (!options.merge) {
    logSkip("--no-merge: the pull request stays open.");
    boxDone("review and merge");
    return;
  }
  const script = `gf:${kind}:finish`;
  const args = finishArgs(options.number, options.admin);
  logGo(`npm run git:switch -- ${head}`);
  logGo(`npm run ${script} -- ${args.join(" ")}`);
  if (options.dryRun) {
    logSkip("Dry run: nothing was reviewed, switched or merged.");
    boxDone("review and merge");
    return;
  }
  const current = exec("git", ["branch", "--show-current"]).out;
  if (current !== head) {
    const switched = exec("npm", ["run", "git:switch", "--", head], true);
    if (switched.status !== 0) {
      logError(`Could not switch to ${head}. Fetch it or commit your changes first.`);
      process.exit(1);
    }
  }
  const finished = exec("npm", ["run", script, "--", ...args], true);
  if (finished.status !== 0) {
    logError(`${script} failed.`);
    process.exit(1);
  }
  boxDone("review and merge");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}

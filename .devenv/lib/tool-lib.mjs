#!/usr/bin/env node

/** ==============================================================
 * 🧰 Tool library
 * ---------------------------------------------------------------
 * Shared helpers for every package-agnostic `.devenv` script:
 * boxed emoji logs, repo-root discovery, `package.json` identity,
 * shell / npm runners, TTY yes/no prompts, and npm/GitHub helpers.
 * Import from sibling tools — do not duplicate logging here.
 *
 * HOW TO RUN:
 *   node .devenv/lib/tool-lib.mjs
 *   (most callers `import { … } from "../lib/tool-lib.mjs"`)
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Shared helpers for package-agnostic `.devenv` tool scripts.
 *
 * 💡 Boxed emoji logging, repo identity, command runners, and TTY prompts.
 * Safe to copy into any repo. The root is the nearest parent with `package.json`.
 *
 * @module tool-lib
 *
 * @example
 * import { boxBanner, logOk, run } from "./tool-lib.mjs";
 * boxBanner("demo");
 * logOk(run("git --version", { inherit: false }));
 */

import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

/**
 * Walks upward from a directory until `package.json` is found.
 *
 * @param {string} startDir - Directory to start from.
 * @returns {string} Absolute repository root.
 * @throws {Error} When no `package.json` exists above `startDir`.
 *
 * @example
 * findRepoRoot(path.dirname(fileURLToPath(import.meta.url)));
 */
export function findRepoRoot(startDir) {
  let dir = path.resolve(startDir);
  while (true) {
    if (existsSync(path.join(dir, "package.json"))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error("package.json not found above the script directory");
    }
    dir = parent;
  }
}

/**
 * Absolute path to the repository root (nearest parent `package.json`).
 *
 * @type {string}
 */
export const repoRoot = findRepoRoot(path.dirname(fileURLToPath(import.meta.url)));

/**
 * @typedef {object} PackageIdentity
 * @property {string} name - npm package name from `package.json`.
 * @property {string} version - Semver version from `package.json`.
 * @property {string} spec - Combined `name@version` publish specifier.
 *
 * Reads and parses the root `package.json`.
 *
 * @returns {PackageIdentity} Name, version, and combined spec.
 * @throws {Error} When `name` or `version` is missing.
 */
export function readPackageIdentity() {
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  if (typeof pkg.name !== "string" || !pkg.name) {
    throw new Error('package.json is missing a string "name" field');
  }
  if (typeof pkg.version !== "string" || !pkg.version) {
    throw new Error('package.json is missing a string "version" field');
  }
  return {
    name: pkg.name,
    version: pkg.version,
    spec: `${pkg.name}@${pkg.version}`,
  };
}

/**
 * Extra argv after the script name (npm forwards after `--`).
 *
 * @returns {string[]} Forwardable CLI arguments.
 */
export function forwardedArgs() {
  return process.argv.slice(2);
}

/**
 * Runs a shell command in the repo root.
 *
 * @param {string} command - Full command line.
 * @param {{ inherit?: boolean }} [options] - When `inherit` is true (default),
 *   pipe stdio to the parent; otherwise capture stdout.
 * @returns {string} Captured stdout when not inheriting; otherwise `""`.
 */
export function run(command, options = {}) {
  const inherit = options.inherit !== false;
  const result = execSync(command, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: inherit ? "inherit" : ["ignore", "pipe", "pipe"],
  });
  return inherit ? "" : String(result ?? "").trim();
}

/**
 * Logs an informational line.
 *
 * @param {string} message - Message body.
 * @returns {void}
 */
export function logInfo(message) {
  console.log(`ℹ️  ${message}`);
}

/**
 * Logs a success line.
 *
 * @param {string} message - Message body.
 * @returns {void}
 */
export function logOk(message) {
  console.log(`✅ ${message}`);
}

/**
 * Logs a skip / no-op line.
 *
 * @param {string} message - Message body.
 * @returns {void}
 */
export function logSkip(message) {
  console.log(`⏭️  ${message}`);
}

/**
 * Logs an error line.
 *
 * @param {string} message - Message body.
 * @returns {void}
 */
export function logError(message) {
  console.error(`❌ ${message}`);
}

/**
 * Logs a start / action line.
 *
 * @param {string} message - Message body.
 * @returns {void}
 */
export function logGo(message) {
  console.log(`▶️  ${message}`);
}

const ANSI_ESCAPE_RE = new RegExp(`${String.fromCharCode(0x1b)}\\[[0-9;]*m`, "g");

/**
 * Column width of one grapheme cluster in typical terminals.
 *
 * @param {string} segment - Single grapheme cluster.
 * @returns {number} 0, 1, or 2.
 */
function graphemeDisplayWidth(segment) {
  if (/[\uFE0F\u200D]/.test(segment)) {
    return 2;
  }
  for (const ch of segment) {
    const cp = ch.codePointAt(0);
    if (cp <= 0x1f) {
      return 0;
    }
    if (cp < 0x7f) {
      continue;
    }
    if (cp >= 0x300 && cp <= 0x36f) {
      continue;
    }
    if (
      (cp >= 0x1100 && cp <= 0x115f) ||
      (cp >= 0x2329 && cp <= 0x232a) ||
      (cp >= 0x2e80 && cp <= 0xa4cf) ||
      (cp >= 0xac00 && cp <= 0xd7a3) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      (cp >= 0xfe10 && cp <= 0xfe19) ||
      (cp >= 0xfe30 && cp <= 0xfe6f) ||
      (cp >= 0xff00 && cp <= 0xff60) ||
      (cp >= 0xffe0 && cp <= 0xffe6) ||
      cp >= 0x1f000 ||
      (cp >= 0x2190 && cp <= 0x21ff) ||
      (cp >= 0x2300 && cp <= 0x23ff) ||
      (cp >= 0x2460 && cp <= 0x24ff) ||
      (cp >= 0x25a0 && cp <= 0x25ff) ||
      (cp >= 0x2600 && cp <= 0x27bf) ||
      (cp >= 0x2900 && cp <= 0x297f) ||
      (cp >= 0x2b00 && cp <= 0x2bff) ||
      (cp >= 0x3030 && cp <= 0x303f) ||
      (cp >= 0x3297 && cp <= 0x3299)
    ) {
      return 2;
    }
  }
  return 1;
}

/**
 * Visible terminal column width (emoji ≈ 2, ASCII ≈ 1). Strips ANSI colors.
 *
 * @param {string} text - Input text.
 * @returns {number} Column count.
 */
export function displayWidth(text) {
  const plain = String(text).replace(ANSI_ESCAPE_RE, "");
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
  let width = 0;
  for (const { segment } of segmenter.segment(plain)) {
    width += graphemeDisplayWidth(segment);
  }
  return width;
}

/**
 * Prints a prettified box banner around a title.
 *
 * @param {string} title - Banner title (emoji allowed).
 * @returns {void}
 */
export function boxBanner(title) {
  const text = ` ${title} `;
  const textWidth = displayWidth(text);
  const width = Math.max(textWidth + 2, 24);
  const pad = width - textWidth;
  const left = Math.floor(pad / 2);
  const right = pad - left;
  const bar = "═".repeat(width);
  console.log(`╔${bar}╗`);
  console.log(`║${" ".repeat(left)}${text}${" ".repeat(right)}║`);
  console.log(`╚${bar}╝`);
}

/**
 * Prints a closing box line for a completed step.
 *
 * @param {string} title - Done title.
 * @returns {void}
 */
export function boxDone(title) {
  const text = ` ✅ ${title} `;
  const textWidth = displayWidth(text);
  const width = Math.max(textWidth + 2, 24);
  const pad = width - textWidth;
  const left = Math.floor(pad / 2);
  const right = pad - left;
  const bar = "─".repeat(width);
  console.log(`┌${bar}┐`);
  console.log(`│${" ".repeat(left)}${text}${" ".repeat(right)}│`);
  console.log(`└${bar}┘`);
}

/**
 * Runs a CLI with boxed logs via `npx --no -- <bin> …`.
 *
 * @param {object} options - Run options.
 * @param {string} options.label - Human label for logs (e.g. `tsc:typecheck`).
 * @param {string} options.bin - Binary name under `node_modules/.bin`.
 * @param {string[]} [options.args] - Arguments passed to the binary.
 * @returns {number} Process exit code.
 *
 * @example
 * runTool({ label: "prettier:check", bin: "prettier", args: ["--check", "."] });
 */
export function runTool(options) {
  const { label, bin, args = [] } = options;
  const { name, version } = readPackageIdentity();
  boxBanner(`▶️  ${label} — ${name}@${version}`);
  const quoted = args.map((arg) => JSON.stringify(arg)).join(" ");
  try {
    run(`npx --no -- ${bin}${quoted ? ` ${quoted}` : ""}`);
    boxDone(label);
    return 0;
  } catch {
    logError(`${label} failed`);
    return 1;
  }
}

/**
 * Whether stdin is an interactive TTY.
 *
 * @returns {boolean} True when prompts are allowed.
 */
export function isInteractive() {
  return Boolean(input.isTTY);
}

/**
 * Asks a yes/no question on TTY.
 *
 * @param {string} label - Question text.
 * @param {boolean} [defaultYes=false] - Default on Enter.
 * @returns {Promise<boolean>} True when yes.
 */
export async function askYesNo(label, defaultYes = false) {
  const hint = defaultYes ? "Y/n" : "y/N";
  const rl = readline.createInterface({ input, output });
  try {
    const answer = (await rl.question(`❓ ${label} (${hint}): `)).trim().toLowerCase();
    if (answer === "") {
      return defaultYes;
    }
    return /^(y|yes)$/.test(answer);
  } finally {
    rl.close();
  }
}

/**
 * Whether `-y` / `--yes` was passed on argv.
 *
 * @returns {boolean} True when non-interactive yes was requested.
 */
export function hasYesFlag() {
  return process.argv.slice(2).some((arg) => arg === "-y" || arg === "--yes");
}

/**
 * Returns whether the exact `name@version` exists on the registry.
 *
 * @param {string} spec - Specifier `name@version`.
 * @returns {boolean} True when visible.
 */
export function packageSpecExistsOnRegistry(spec) {
  try {
    run(`npm view "${spec}" version`, { inherit: false });
    return true;
  } catch {
    return false;
  }
}

/**
 * Prints the npm whoami identity or throws.
 *
 * @returns {string} Logged-in npm username.
 */
export function requireNpmWhoami() {
  try {
    const user = run("npm whoami", { inherit: false });
    if (!user) {
      throw new Error("empty whoami");
    }
    return user;
  } catch {
    throw new Error(
      "npm whoami failed. Log in with an account that can publish under the package scope (npm login), then retry.",
    );
  }
}

/**
 * Reads the latest published version string for a package name, if any.
 *
 * @param {string} name - Package name.
 * @returns {string | null} Version or null.
 */
export function readPublishedVersion(name) {
  try {
    const version = run(`npm view "${name}" version`, { inherit: false });
    return version || null;
  } catch {
    return null;
  }
}

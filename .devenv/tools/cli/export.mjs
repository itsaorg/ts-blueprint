#!/usr/bin/env node
/** ==============================================================
 * 📤 Export the init CLI
 * ---------------------------------------------------------------
 * Copies the compiled init CLI (`dist/cli/**\/*.js`) into another
 * template repository's `cli/` folder, so every `@itsaorg`
 * template ships the same CLI with no dependencies. The CLI reads
 * that template's own package.json at run time. Each file gets a
 * "generated" banner and loses its source-map comment. It is
 * idempotent: files that already match are skipped, and files no
 * longer built are removed. Run `npm run tsc:build` first.
 *
 * HOW TO RUN:
 *   npm run cli:export -- ../fastify-blueprint
 *   npm run cli:export -- ../fastify-blueprint --dry-run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */
/**
 * npm script `cli:export` — vendors the compiled init CLI into a template.
 *
 * @module cli-export
 *
 * @example
 * //   npm run tsc:build && npm run cli:export -- ../fastify-blueprint
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  logSkip,
  readPackageIdentity,
  repoRoot,
} from "../../lib/tool-lib.mjs";

const args = forwardedArgs();
const targetArg = args.find((arg) => !arg.startsWith("--"));
const dryRun = args.includes("--dry-run");

boxBanner("📤 cli export");
if (!targetArg) {
  logError("Usage: npm run cli:export -- <template-repo-folder> [--dry-run]");
  process.exit(1);
}
const sourceDir = path.join(repoRoot, "dist", "cli");
const targetRoot = path.resolve(repoRoot, targetArg);
const targetDir = path.join(targetRoot, "cli");
if (!existsSync(path.join(sourceDir, "main.js"))) {
  logError("dist/cli/main.js is missing. Run npm run tsc:build first.");
  process.exit(1);
}
if (!existsSync(path.join(targetRoot, "package.json"))) {
  logError(`${targetRoot} has no package.json.`);
  process.exit(1);
}
const { name, version } = readPackageIdentity();
const banner = `// Generated from ${name}@${version} src/cli by npm run cli:export. Do not edit here.\n`;

/**
 * Lists `.js` files under a folder, relative and `/`-separated.
 *
 * @param {string} dir - Folder to walk.
 * @returns {string[]} Relative paths.
 */
function listJs(dir) {
  if (!existsSync(dir)) {
    return [];
  }
  const out = [];
  const walk = (current) => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        walk(absolute);
      } else if (entry.name.endsWith(".js")) {
        out.push(path.relative(dir, absolute).split(path.sep).join("/"));
      }
    }
  };
  walk(dir);
  return out.sort();
}

const wanted = listJs(sourceDir);
let written = 0;
for (const relative of wanted) {
  const raw = readFileSync(path.join(sourceDir, ...relative.split("/")), "utf8");
  const body = raw.replace(/^\/\/# sourceMappingURL=.*$/m, "").trimEnd();
  const shebang = body.startsWith("#!") ? `${body.slice(0, body.indexOf("\n") + 1)}` : "";
  const text = `${shebang}${banner}${shebang ? body.slice(shebang.length) : body}\n`;
  const target = path.join(targetDir, ...relative.split("/"));
  if (existsSync(target) && readFileSync(target, "utf8") === text) {
    continue;
  }
  logGo(`cli/${relative}`);
  if (!dryRun) {
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, text);
  }
  written += 1;
}
for (const stale of listJs(targetDir).filter((relative) => !wanted.includes(relative))) {
  logGo(`remove cli/${stale}`);
  if (!dryRun) {
    rmSync(path.join(targetDir, ...stale.split("/")));
  }
  written += 1;
}
if (written === 0) {
  logSkip(`${targetDir} already matches ${name}@${version}.`);
} else if (dryRun) {
  logSkip(`Dry run: ${String(written)} change(s) not written.`);
} else {
  logOk(`${String(written)} file(s) updated in ${targetDir}.`);
}
boxDone("cli export");

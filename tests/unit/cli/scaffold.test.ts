/** ==============================================================
 * 🧪 Init CLI tests
 * ---------------------------------------------------------------
 * Covers the scaffold (first run, idempotent second run, kept
 * edits, --force, --dry-run), the identity rewrite, the file
 * filter, the argument parser and the identity questions.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { parseCliArgs } from "../../../src/cli/args.js";
import {
  defaultFolder,
  isValidName,
  isValidRepo,
  resolveIdentity,
  suggestName,
} from "../../../src/cli/identity.js";
import { applyIdentity, applyLockIdentity } from "../../../src/cli/package-json.js";
import { scaffold } from "../../../src/cli/scaffold.js";
import { isTemplateFile, listTemplateFiles } from "../../../src/cli/template-files.js";
import {
  readOwnTemplateSource,
  readTemplateSource,
  toCloneUrl,
} from "../../../src/cli/template-source.js";
import type { ProjectIdentity } from "../../../src/cli/types/project-identity.js";

const identity: ProjectIdentity = {
  name: "@acme/my-lib",
  description: "My library",
  author: "Ada Lovelace",
  repo: "acme/my-lib",
};

let root: string;
let source: string;
let target: string;

/** Writes a file under a folder, creating parents. */
function put(dir: string, relative: string, text: string): void {
  const file = path.join(dir, ...relative.split("/"));
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "cli-test-"));
  source = path.join(root, "template");
  target = path.join(root, "project");
  put(
    source,
    "package.json",
    JSON.stringify({
      name: "@itsaorg/ts-blueprint",
      version: "1.1.0",
      bin: { "ts-blueprint": "dist/cli/main.js" },
      funding: { type: "github" },
      keywords: ["template"],
      type: "module",
    }),
  );
  put(
    source,
    "package-lock.json",
    JSON.stringify({
      name: "@itsaorg/ts-blueprint",
      version: "1.1.0",
      packages: { "": { name: "@itsaorg/ts-blueprint", version: "1.1.0", bin: {} } },
    }),
  );
  put(source, "README.md", "# Template\n");
  put(source, "src/index.ts", "export {};\n");
  put(source, "src/cli/main.ts", "// cli\n");
  put(source, "tests/unit/cli/scaffold.test.ts", "// test\n");
  put(source, ".changeset/config.json", "{}\n");
  put(source, ".changeset/brave-cats.md", "---\n---\n");
  put(source, "CHANGELOG.md", "# Template history\n");
  put(source, "docs/index.html", "<html></html>\n");
  put(source, ".git/HEAD", "ref: refs/heads/main\n");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("template files", () => {
  it("leaves out git data, docs, history, changesets and the CLI", () => {
    expect(listTemplateFiles(source)).toEqual([
      ".changeset/config.json",
      "README.md",
      "package-lock.json",
      "package.json",
      "src/index.ts",
    ]);
    expect(isTemplateFile(".changeset/README.md")).toBe(true);
    expect(isTemplateFile("node_modules/x/index.js")).toBe(false);
    expect(isTemplateFile("cli/main.js")).toBe(false);
  });

  it("copies only what git tracks or would track in a checkout", () => {
    const repo = path.join(root, "checkout");
    put(repo, ".gitignore", "out/\n*.tsbuildinfo\n");
    put(repo, "package.json", "{}\n");
    put(repo, "src/index.ts", "export {};\n");
    put(repo, "out/index.html", "<html></html>\n");
    put(repo, "tsconfig.tsbuildinfo", "{}\n");
    execFileSync("git", ["init", "-q", repo]);
    execFileSync("git", ["-C", repo, "add", "package.json"]);
    expect(listTemplateFiles(repo)).toEqual([".gitignore", "package.json", "src/index.ts"]);
  });
});

describe("scaffold", () => {
  it("creates every file on the first run, with the new identity", () => {
    const report = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
    });
    expect(report.every((entry) => entry.outcome === "created")).toBe(true);
    const pkg = JSON.parse(readFileSync(path.join(target, "package.json"), "utf8")) as Record<
      string,
      unknown
    >;
    expect(pkg["name"]).toBe("@acme/my-lib");
    expect(pkg["version"]).toBe("0.0.0");
    expect(pkg["bin"]).toBeUndefined();
    expect(pkg["funding"]).toBeUndefined();
    expect(pkg["repository"]).toEqual({
      type: "git",
      url: "git+https://github.com/acme/my-lib.git",
    });
    expect(readFileSync(path.join(target, "CHANGELOG.md"), "utf8")).toBe("# @acme/my-lib\n");
    expect(existsSync(path.join(target, "src/cli/main.ts"))).toBe(false);
  });

  it("puts the repo name into devenv.json, and keeps the user's edits", () => {
    put(source, ".devenv/devenv.json", '{\n  "name": "ts-blueprint",\n  "tasks": {}\n}\n');
    const options = { sourceDir: source, targetDir: target, identity, force: false, dryRun: false };
    const outcome = (): string | undefined =>
      scaffold(options).find((entry) => entry.path === ".devenv/devenv.json")?.outcome;
    const file = path.join(target, ".devenv", "devenv.json");
    expect(outcome()).toBe("created");
    expect(readFileSync(file, "utf8")).toBe('{\n  "name": "my-lib",\n  "tasks": {}\n}\n');
    expect(outcome()).toBe("unchanged");
    put(target, ".devenv/devenv.json", '{ "name": "my-lib", "tools": ["gh"] }\n');
    expect(outcome()).toBe("kept");
  });

  it("changes nothing on a second run", () => {
    scaffold({ sourceDir: source, targetDir: target, identity, force: false, dryRun: false });
    const again = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
    });
    expect(again.every((entry) => entry.outcome === "unchanged")).toBe(true);
  });

  it("keeps a file the user changed, and replaces it with force", () => {
    scaffold({ sourceDir: source, targetDir: target, identity, force: false, dryRun: false });
    writeFileSync(path.join(target, "README.md"), "# Mine\n");
    const kept = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
    });
    expect(kept.find((entry) => entry.path === "README.md")?.outcome).toBe("kept");
    expect(readFileSync(path.join(target, "README.md"), "utf8")).toBe("# Mine\n");
    const forced = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: true,
      dryRun: false,
    });
    expect(forced.find((entry) => entry.path === "README.md")?.outcome).toBe("overwritten");
    expect(readFileSync(path.join(target, "README.md"), "utf8")).toBe("# Template\n");
  });

  it("keeps the user's version and dependencies when only the identity changes", () => {
    scaffold({ sourceDir: source, targetDir: target, identity, force: false, dryRun: false });
    const file = path.join(target, "package.json");
    const edited = {
      ...(JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>),
      version: "2.0.0",
      dependencies: { zod: "^4.0.0" },
    };
    writeFileSync(file, `${JSON.stringify(edited, null, 2)}\n`);
    const report = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
    });
    expect(report.find((entry) => entry.path === "package.json")?.outcome).toBe("unchanged");
    const renamed = scaffold({
      sourceDir: source,
      targetDir: target,
      identity: { ...identity, description: "New" },
      force: false,
      dryRun: false,
    });
    expect(renamed.find((entry) => entry.path === "package.json")?.outcome).toBe("updated");
    const pkg = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>;
    expect(pkg["version"]).toBe("2.0.0");
    expect(pkg["dependencies"]).toEqual({ zod: "^4.0.0" });
  });

  it("writes nothing in a dry run", () => {
    const report = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: true,
    });
    expect(report.length).toBeGreaterThan(0);
    expect(existsSync(target)).toBe(false);
  });
});

describe("identity rewrite", () => {
  it("is stable when applied twice", () => {
    const once = applyIdentity('{"name":"x","version":"1.0.0"}', identity, true);
    expect(applyIdentity(once, identity, false)).toBe(once);
    const lock = applyLockIdentity(
      '{"name":"x","version":"1.0.0","packages":{"":{"name":"x"}}}',
      identity,
      true,
    );
    expect(applyLockIdentity(lock, identity, false)).toBe(lock);
    expect(JSON.parse(lock)).toMatchObject({
      name: "@acme/my-lib",
      version: "0.0.0",
      packages: { "": { name: "@acme/my-lib" } },
    });
  });

  it("drops the vendored cli/ folder from files", () => {
    const pkg = JSON.parse(
      applyIdentity('{"name":"x","files":["dist/","cli/","README.md"]}', identity, true),
    ) as { files: string[] };
    expect(pkg.files).toEqual(["dist/", "README.md"]);
  });

  it("makes a project private when the template says so", () => {
    const text = '{"name":"x","publishConfig":{"access":"public"},"blueprint":{"private":true}}';
    const pkg = JSON.parse(applyIdentity(text, identity, true)) as Record<string, unknown>;
    expect(pkg["private"]).toBe(true);
    expect(pkg["publishConfig"]).toBeUndefined();
    expect(pkg["blueprint"]).toBeUndefined();
    expect(applyIdentity(applyIdentity(text, identity, true), identity, false)).toBe(
      applyIdentity(text, identity, true),
    );
  });

  it("refuses a package.json that is not an object", () => {
    expect(() => applyIdentity("[]", identity, true)).toThrow(/JSON object/);
  });
});

describe("arguments", () => {
  it("parses init, the folder and the flags", () => {
    const args = parseCliArgs([
      "init",
      "my-lib",
      "--yes",
      "--dry-run",
      "--no-install",
      "--name",
      "my-lib",
    ]);
    expect(args).toMatchObject({
      command: "init",
      dir: "my-lib",
      yes: true,
      dryRun: true,
      install: false,
      git: true,
      name: "my-lib",
    });
    expect(parseCliArgs(["my-lib"]).dir).toBe("my-lib");
    expect(parseCliArgs(["--help"]).command).toBe("help");
    expect(parseCliArgs(["-v"]).command).toBe("version");
  });

  it("refuses an unknown flag", () => {
    expect(() => parseCliArgs(["--frce"])).toThrow();
  });
});

describe("identity questions", () => {
  it("suggests a safe name and checks names and repos", () => {
    expect(suggestName("./My Lib")).toBe("my-lib");
    expect(isValidName("@acme/my-lib")).toBe(true);
    expect(isValidName("My Lib")).toBe(false);
    expect(isValidRepo("acme/my-lib")).toBe(true);
    expect(isValidRepo("acme")).toBe(false);
  });

  it("names the default folder after the blueprint", () => {
    expect(defaultFolder("@itsaorg/expo-blueprint")).toBe("my-expo-project");
    expect(defaultFolder("@itsaorg/ts-blueprint")).toBe("my-ts-project");
  });

  it("takes defaults with --yes", async () => {
    const args = parseCliArgs(["my-lib", "--yes"]);
    await expect(resolveIdentity(args, "my-lib", "Ada Lovelace", null)).resolves.toEqual({
      name: "my-lib",
      description: "my-lib",
      author: "Ada Lovelace",
      repo: "ada-lovelace/my-lib",
    });
  });

  it("asks again after an invalid answer", async () => {
    const answers = ["Bad Name", "good-name", "", "", "acme/good-name"];
    const asked: string[] = [];
    const ask = (question: string, fallback: string): Promise<string> => {
      asked.push(question);
      const answer = answers.shift() ?? "";
      return Promise.resolve(answer || fallback);
    };
    const result = await resolveIdentity(parseCliArgs(["x"]), "x", "Ada", ask);
    expect(result.name).toBe("good-name");
    expect(result.repo).toBe("acme/good-name");
    expect(asked.filter((question) => question.startsWith("📦"))).toHaveLength(2);
  });

  it("stops in --yes mode on an invalid flag value", async () => {
    await expect(
      resolveIdentity(parseCliArgs(["x", "--yes", "--name", "Bad Name"]), "x", "", null),
    ).rejects.toThrow(/not valid/);
  });
});

describe("template source", () => {
  it("reads the template identity from package.json", () => {
    expect(toCloneUrl("git+https://github.com/itsaorg/ts-blueprint.git")).toBe(
      "https://github.com/itsaorg/ts-blueprint.git",
    );
    expect(toCloneUrl("https://github.com/itsaorg/ts-blueprint")).toBe(
      "https://github.com/itsaorg/ts-blueprint.git",
    );
    expect(readTemplateSource(readFileSync("package.json", "utf8")).name).toBe(
      "@itsaorg/ts-blueprint",
    );
    expect(() => readTemplateSource("{}")).toThrow(/name, version/);
    expect(readOwnTemplateSource().name).toBe("@itsaorg/ts-blueprint");
  });
});

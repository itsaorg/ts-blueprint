/** ==============================================================
 * 🧪 Init CLI option tests
 * ---------------------------------------------------------------
 * Covers the options a template declares in package.json: reading
 * and checking them, the `--<option>` flags, the prompt and the
 * defaults, and the scaffold with overlay files and removed paths.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { parseCliArgs } from "../../../src/cli/args.js";
import type { Ask } from "../../../src/cli/identity.js";
import {
  isRemoved,
  optionHelpLines,
  overlayPrefixes,
  readBlueprintOptions,
  resolveChoices,
} from "../../../src/cli/options.js";
import { scaffold } from "../../../src/cli/scaffold.js";
import { isTemplateFile } from "../../../src/cli/template-files.js";
import type { BlueprintOption } from "../../../src/cli/types/blueprint-option.js";
import type { ProjectIdentity } from "../../../src/cli/types/project-identity.js";

const mode: BlueprintOption = {
  name: "mode",
  question: "Static export or Next.js server?",
  choices: ["static", "server"],
  default: "static",
  remove: { server: ["public/static-only.txt", "out-docs/"] },
};

const identity: ProjectIdentity = {
  name: "@acme/my-site",
  description: "My site",
  author: "Ada Lovelace",
  repo: "acme/my-site",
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

/** Reads a project file. */
function read(relative: string): string {
  return readFileSync(path.join(target, ...relative.split("/")), "utf8");
}

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "cli-options-"));
  source = path.join(root, "template");
  target = path.join(root, "project");
  put(source, "package.json", JSON.stringify({ name: "@itsaorg/x", version: "1.0.0" }));
  put(source, "next.config.ts", "export default { output: 'export' };\n");
  put(source, "public/static-only.txt", "static\n");
  put(source, "out-docs/a.md", "a\n");
  put(
    source,
    ".blueprint/mode/server/next.config.ts",
    "export default { output: 'standalone' };\n",
  );
  put(source, ".blueprint/mode/server/src/server-only.ts", "export {};\n");
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("reading options", () => {
  it("reads declared options and fills the default", () => {
    const options = readBlueprintOptions(
      JSON.stringify({
        blueprint: {
          options: [{ name: "mode", question: "Which?", choices: ["static", "server"] }],
        },
      }),
    );
    expect(options).toEqual([
      {
        name: "mode",
        question: "Which?",
        choices: ["static", "server"],
        default: "static",
        remove: {},
      },
    ]);
    expect(readBlueprintOptions("{}")).toEqual([]);
  });

  it("refuses malformed options", () => {
    const of = (option: unknown): string => JSON.stringify({ blueprint: { options: [option] } });
    expect(() =>
      readBlueprintOptions(of({ name: "force", question: "q", choices: ["a", "b"] })),
    ).toThrow(/not a usable option name/);
    expect(() => readBlueprintOptions(of({ name: "mode", question: "q", choices: ["a"] }))).toThrow(
      /two or more/,
    );
    expect(() =>
      readBlueprintOptions(of({ name: "mode", question: "q", choices: ["a", "b"], default: "c" })),
    ).toThrow(/default must be/);
    expect(() =>
      readBlueprintOptions(
        of({ name: "mode", question: "q", choices: ["a", "b"], remove: { c: ["x"] } }),
      ),
    ).toThrow(/not a choice/);
    expect(() => readBlueprintOptions(JSON.stringify({ blueprint: { options: {} } }))).toThrow(
      /must be a list/,
    );
  });
});

describe("choosing answers", () => {
  it("takes the flag, then the prompt, then the default", async () => {
    expect(parseCliArgs(["x", "--mode", "server"], ["mode"]).choices).toEqual({ mode: "server" });
    expect(parseCliArgs(["x"], ["mode"]).choices).toEqual({ mode: undefined });
    expect(() => parseCliArgs(["x", "--mode", "server"])).toThrow();

    expect(await resolveChoices([mode], { mode: "server" }, null)).toEqual({ mode: "server" });
    expect(await resolveChoices([mode], {}, null)).toEqual({ mode: "static" });
    const ask: Ask = vi.fn(() => Promise.resolve("server"));
    expect(await resolveChoices([mode], {}, ask)).toEqual({ mode: "server" });
  });

  it("asks again after a wrong answer and refuses a wrong flag", async () => {
    const answers = ["nope", "static"];
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    const ask: Ask = () => Promise.resolve(answers.shift() ?? "");
    expect(await resolveChoices([mode], {}, ask)).toEqual({ mode: "static" });
    expect(log).toHaveBeenCalledWith("   Choose one of: static, server");
    log.mockRestore();
    await expect(resolveChoices([mode], { mode: "nope" }, null)).rejects.toThrow(
      /--mode must be one of static, server/,
    );
  });

  it("lists the options in help", () => {
    expect(optionHelpLines([mode])).toEqual([
      "      --mode <static|server>  Static export or Next.js server? (default static)",
    ]);
  });
});

describe("scaffold with options", () => {
  it("never copies the overlay folder itself", () => {
    expect(isTemplateFile(".blueprint/mode/server/next.config.ts")).toBe(false);
  });

  it("copies the base files for the default answer", () => {
    scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
      options: [mode],
      choices: { mode: "static" },
    });
    expect(read("next.config.ts")).toContain("'export'");
    expect(existsSync(path.join(target, "public", "static-only.txt"))).toBe(true);
    expect(existsSync(path.join(target, "src", "server-only.ts"))).toBe(false);
    expect(existsSync(path.join(target, ".blueprint"))).toBe(false);
  });

  it("applies the overlay and leaves out removed paths", () => {
    const report = scaffold({
      sourceDir: source,
      targetDir: target,
      identity,
      force: false,
      dryRun: false,
      options: [mode],
      choices: { mode: "server" },
    });
    expect(read("next.config.ts")).toContain("'standalone'");
    expect(read("src/server-only.ts")).toBe("export {};\n");
    expect(existsSync(path.join(target, "public", "static-only.txt"))).toBe(false);
    expect(existsSync(path.join(target, "out-docs"))).toBe(false);
    expect(report.map((entry) => entry.path)).toContain("src/server-only.ts");
  });

  it("matches removed paths and overlay folders", () => {
    expect(isRemoved("out-docs/a.md", [mode], { mode: "server" })).toBe(true);
    expect(isRemoved("out-docs/a.md", [mode], { mode: "static" })).toBe(false);
    expect(overlayPrefixes([mode], { mode: "server" })).toEqual([".blueprint/mode/server/"]);
  });
});

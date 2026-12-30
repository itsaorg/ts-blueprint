# Changelog

## 1.3.0

### ✨ Minor Changes

- 69dca71: ✨ Use vk instead of the devenv scripts

  - [✨ Added](#-added)
  - [🔧 Changed](#-changed)
  - [🗑️ Removed](#️-removed)
  - [📌 Good to know](#-good-to-know)

  #### ✨ Added
  - 🧰 `@itsaorg/vishwakarma` (`vk`) is a dev dependency, and `.vishwakarma/vk.json` holds the tasks and hooks of the repo
  - 🏗️ A project made with `init` starts on `vk`, with its own name in `vk.json`
  - 🛡️ The Git hooks refuse a direct commit or push to `main` and `develop`
  - 📝 The GitHub Release page shows the changelog text of its version

  #### 🔧 Changed
  - 🌿 Git, Git Flow, GitHub, npm and changeset commands run as `vk <command>`, or `npm run vk -- <command>`
  - 📁 `.devenv/` is gone. The few scripts that `vk` does not have are in `scripts/`
  - 🐶 An install no longer signs in to GitHub or npm, and no longer syncs labels
  - 🏷️ `vk gh:label:sync` keeps labels that are not in `labels.json`; the old script deleted them

  #### 🗑️ Removed
  - 🗑️ The `git:*`, `gf:*`, `gh:*`, `npm:*` and `changeset:*` scripts in `package.json`
  - 🌊 Git Flow AVH is not needed any more

  #### 📌 Good to know
  - 📌 Projects made with an older version keep their scripts and go on working

### 🩹 Patch Changes

- f0a9292: 🐛 Name the default project folder after the blueprint

  - [🐛 Fixed](#-fixed)

  #### 🐛 Fixed
  - 🐛 `init` without a folder now creates `my-ts-project`, and `my-expo-project` in expo-blueprint, instead of `my-ts-lib` in every blueprint

- 224f912: ⬆️ Update lint-staged and typescript-eslint

  - [🔧 Changed](#-changed-1)

  #### 🔧 Changed
  - ⬆️ `lint-staged` and `typescript-eslint` are at their newest versions in this repo and in new projects.

## 1.2.0

### ✨ Minor Changes

- 7d374e8: The init CLI can ask a template's own questions. A template declares them in `package.json` under `blueprint.options` (name, question, choices, default, and paths each choice leaves out), and ships overlay files under `.blueprint/<option>/<choice>/`. Each option is also a `--<option> <choice>` flag, `--yes` takes the defaults, and `--help` lists them.
- 7c2fdbd: I made `npm run npm:publish:local` always reserve the package name with `0.0.0` (or a `0.0.0-<tag>` from `--version`), whatever `package.json` says, and restore `package.json` afterwards, so the real version stays for the release workflow with provenance. `npm run npm:deprecate:reservation` now takes several versions and defaults to `0.0.0` and `0.0.0-stage`.

## 1.1.0

### ✨ Minor Changes

- dc9a86d: I added `npm run gh:pr:review:merge -- <n> --body-file <path> [--admin] [--no-merge] [--dry-run]`. It submits a review (an approval, or a comment review when GitHub refuses to let the author approve), switches to the PR's head branch, and merges it through `gf:<feature|bugfix|hotfix>:finish -- --allow-unapproved --pr <n> --merge`, with `--admin` when asked.
- e0abf0e: I added an interactive init CLI: `npx @itsaorg/ts-blueprint init my-lib` asks for the folder, package name, description, author and GitHub repo, copies the template at its own version tag, gives `package.json` the new identity, and can create a git repo on `main` and `develop` and run `npm run setup`. It is safe to run again: matching files are skipped and changed files are kept unless `--force` is passed. `--yes` and `--dry-run` are supported.
- 3f450a6: I gave every issue form and the pull request template one layout: a unique emoji on every heading, a table of contents and a Mermaid flow from issue to merge. Issue titles are now `✨ FR:`, `🐞 BUG:`, `🧹 CHORE:` and the new `🛡️ SEC:` form, and every form adds `📥 Needs Triage`. Branch names must be `feature/<issue>-<slug>` with a kebab-case slug of at most 50 characters, built from the title without its prefix. `npm run git:commit` is new.

## 1.0.4

### 🩹 Patch Changes

- f3f1a63: Add npm run gh:run:logs and gh:run:rerun to read a failed workflow run and re-run it on the same commit
- aee11de: Refresh every dependency to its newest version inside its major, so repos created from this template start without a batch of Dependabot pull requests, and add the npm:deps:outdated, npm:deps:update and npm:deps:remove scripts. `gf:release:start` now runs `npm:deps:outdated -- --strict` and refuses a release while Dependabot would still open pull requests, so `main` never carries that debt into a new repo (`--allow-outdated` skips it).
- 3152238: Add the shared workflow scripts git:upstream:set, git:switch, git:sync:base, git:tag:verify, gh:pr:checks, gh:pr:assign, gh:comment:create, gh:issue:create, gh:milestone:ensure, gh:run:watch, gh:release:status and npm:deps:add, and open non-interactive PRs with the linked issue's title and assignees

## 1.0.3

### 🩹 Patch Changes

- f3419e1: Add npm run gh:pr:dependabot to list, merge (into develop only) or close Dependabot pull requests
- 68b89ea: Add an opt-in --admin flag to the gf:*:finish scripts and gh:pr:dependabot merge so a solo maintainer can merge past a required-review rule, with a merge commit only
- f4a567d: Add npm run gf:release:backmerge to merge main back into develop after a release, with --admin and --no-merge
- 01de541: Use the explicit engines range >=26.0.0 <27.0.0 and add npm run git:pull to fast-forward the current branch from origin

## 1.0.2

### 🩹 Patch Changes

- 746f949: Use line-v{major} dist-tags (npm rejects bare v0/v1 as SemVer ranges).
- f572f43: Document Trusted Publishing bind/verify, Dependabot ops checklist, and ephemeral .git publish body-file hygiene.

## 1.0.1

### 💥 Major Changes

- 9c576cf: Harden npm publish dist-tags, version floor on release/hotfix, and realign to 1.0.1 as latest (archive 0.1.1 under v0; deprecate registry 1.0.0).

## 0.1.1

### 🩹 Patch Changes

- 0f3cb17: Bump lint-staged to 17.6.1 and document Dependabot reaching main via release only.

## 0.1.0

### ✨ Minor Changes

- 4e9a595: Default finish to merge commits; auto-pick issue forms on typed starts.

## 0.0.0

Unreleased. Name reservation publish is 0.0.0; the first feature cut is 0.1.0.

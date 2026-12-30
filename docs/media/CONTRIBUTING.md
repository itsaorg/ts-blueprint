# Contributing

## 🗂️ Table Of Contents

- [Contributing](#contributing)
  - [🗂️ Table Of Contents](#️-table-of-contents)
  - [🧰 Prerequisites](#-prerequisites)
  - [📥 Clone and install](#-clone-and-install)
  - [🌱 Start a branch](#-start-a-branch)
  - [🧪 Scripts](#-scripts)
  - [🛠️ vk commands](#️-vk-commands)
  - [📁 `.devenv` layout](#-devenv-layout)
  - [🐶 Prepare lifecycle](#-prepare-lifecycle)
  - [🚀 Setup (after clone)](#-setup-after-clone)
  - [💬 Commit messages](#-commit-messages)
  - [🪝 Husky hooks](#-husky-hooks)
  - [🐛 Open an issue](#-open-an-issue)
  - [🏷️ Labels](#️-labels)
  - [🔀 Open a pull request](#-open-a-pull-request)
  - [✅ Required check](#-required-check)
  - [🧩 Maintaining the blueprint](#-maintaining-the-blueprint)
  - [📘 How-to FAQ](#-how-to-faq)

Follow the steps in order the first time. Later changes can start at [Start a branch](#-start-a-branch). Step-by-step tutorials live in [HOW-TO.md](HOW-TO.md).

## 🧰 Prerequisites

Install these before you clone:

1. Git.
2. Node.js at the version in `.nvmrc`. Check with `node -v`.
3. npm (it ships with Node).
4. The GitHub CLI (`gh`), signed in, for the commands that use GitHub.

`vk` checks all of this with `vk doctor`, and `vk machine install` installs what is missing.

You do not need a global TypeScript install. Project tools live in `devDependencies` and run through `npm run`.

## 📥 Clone and install

```bash
git clone <repository HTTPS URL>
```

```bash
cd <repository directory>
```

```bash
npm clean-install
```

`npm clean-install` installs the exact lockfile (same as the old `npm ci` alias; this repo uses the long name) and runs [`prepare`](#-prepare-lifecycle). Do not use `npm install` for a clean checkout unless a maintainer asked you to refresh the lockfile.

This repo pins [`vk`](https://github.com/itsaorg/vishwakarma) (`@itsaorg/vishwakarma`) as a dev dependency. The guides write `vk <command>`, which works after `npm install --global @itsaorg/vishwakarma` and hands over to the pinned version. Without the global copy, run `npm run vk -- <command>`.

## 🌱 Start a branch

Branches follow Git Flow: `main`, `develop`, `feature/`, `bugfix/`, `release/`, `hotfix/`, `support/`. Tags use the prefix `v`.

A feature or bugfix branch is named `feature/<issue>-<slug>` (or `bugfix/<issue>-<slug>`). The slug is kebab-case (`a-z`, `0-9`, single dashes), at most 50 characters, and leaves out the title prefix: issue #42 `✨ FR: Add login` starts `feature/42-add-login`.

```bash
vk gf:feature:start 42-add-login
```

It starts from the newest `develop` on GitHub, and stops when the issue is closed. With `--worktree` the branch gets its own folder. See [HOW-TO.md](HOW-TO.md) for the whole path.

When the change should bump the published package, run `vk changeset:add` on the branch and commit the new `.changeset/*.md` file with it. A feature is a minor or major version, a bugfix a patch. `vk changeset:version` runs only on `release/*` and `hotfix/*`. Tags (`v*`) start `.github/workflows/release.yml`.

Put product types under `src/`. Do not add a root `types/` directory. The published entry is `dist/`.

## 🧪 Scripts

`package.json` holds the commands of this repo. Every name starts with the tool, then an action (`tsc:typecheck`, `vitest:run`). Call them with `npm run`, not `tsc`, `eslint` or `vitest` directly. Every code file starts with the boxed banner: emoji title, what the file does, how to run or load it, and the Apache-2.0 copyright.

| Script                                                  | What it does                                                                                                                      | Writes files?                       |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `npm run setup`                                         | `npm clean-install` (runs `prepare`), then `check`                                                                                | Yes, `node_modules/` and `dist/`    |
| `npm run check`                                         | CI gate through `vk check`, in order: `tsc:typecheck`, `prettier:check`, `eslint:lint`, `layout:check`, `vitest:run`, `tsc:build` | Yes. The last step rebuilds `dist/` |
| `npm run vk -- <command>`                               | Runs the pinned `vk`                                                                                                              | Depends on the command              |
| `npm run tsc:typecheck`                                 | Typecheck only (`tsc --noEmit`)                                                                                                   | No                                  |
| `npm run tsc:emit`                                      | Emit JavaScript and declarations into `dist/`                                                                                     | Yes, `dist/`                        |
| `npm run tsc:build`                                     | `clean:dist`, then `tsc:emit`                                                                                                     | Yes, replaces `dist/`               |
| `npm run prettier:check`                                | Check formatting                                                                                                                  | No                                  |
| `npm run prettier:write`                                | Rewrite formatting                                                                                                                | Yes, source and docs                |
| `npm run eslint:lint`                                   | Lint                                                                                                                              | No                                  |
| `npm run eslint:fix`                                    | Lint and autofix                                                                                                                  | Yes, source                         |
| `npm run layout:check`                                  | One principal export per source file                                                                                              | No                                  |
| `npm run format:check`                                  | `prettier:check`, `eslint:lint`, then `layout:check`                                                                              | No                                  |
| `npm run format:write`                                  | `prettier:write`, `eslint:fix`, then `layout:check`                                                                               | Yes, source and docs                |
| `npm run vitest`                                        | Vitest in watch mode                                                                                                              | No                                  |
| `npm run vitest:run`                                    | Tests once                                                                                                                        | No                                  |
| `npm run vitest:verbose`                                | Tests once, verbose reporter                                                                                                      | No                                  |
| `npm run vitest:coverage`                               | Tests plus a coverage report                                                                                                      | Yes, `coverage/`                    |
| `npm run commitlint`                                    | Check a commit message                                                                                                            | No                                  |
| `npm run lint-staged`                                   | Prettier and ESLint on staged files                                                                                               | Yes, staged files                   |
| `npm run typedoc:build`                                 | Regenerate the GitHub Pages site in `docs/`                                                                                       | Yes, replaces `docs/`               |
| `npm run clean:dist`, `clean:coverage`, `clean:modules` | Delete `dist/`, `coverage/` or `node_modules/`                                                                                    | Yes, deletes it                     |
| `npm run clean:all`                                     | Delete all three                                                                                                                  | Yes, deletes them                   |
| `npm run cli:export -- <folder>`                        | Copy the compiled init CLI into another blueprint                                                                                 | Yes, in that folder                 |
| `npm run npm:deprecate:reservation`                     | Deprecate the placeholder that reserved the npm name                                                                              | Yes, on npm                         |

`docs/` is the TypeDoc site used for GitHub Pages. It is tracked, so commit it after `typedoc:build`.

## 🛠️ vk commands

Git, Git Flow, GitHub, npm and changesets go through `vk`. Every command that changes something has `--dry-run`, and `--yes --json` for scripts and agents. The [vk guide](https://github.com/itsaorg/vishwakarma/blob/main/docs/USAGE.md) has them all.

| Command                                                          | What it does                                                                                          |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `vk doctor`                                                      | Checks this machine and repo, with a fix for each problem                                             |
| `vk gf:feature:start`, `publish`, `finish`                       | A feature branch from start to cleanup. `bugfix`, `hotfix`, `release` and `support` work the same way |
| `vk gf:release:backmerge`                                        | Brings `main` back into `develop` with a pull request                                                 |
| `vk git:commit --all --file <file>`                              | Commits through the hooks                                                                             |
| `vk git:pull`, `git:switch`, `git:sync:base`                     | Moves a branch forward, switches, or merges `develop` into your branch                                |
| `vk git:tag:version --push`                                      | Tags the version in `package.json` on `main`                                                          |
| `vk changeset:add`, `changeset:status`, `changeset:version`      | Writes, lists and applies changesets                                                                  |
| `vk changeset:notes v1.2.0`                                      | Prints the changelog text of one version                                                              |
| `vk gh:issue:create`, `gh:comment:create`, `gh:milestone:ensure` | Issues, comments and milestones                                                                       |
| `vk gh:pr:checks`, `gh:pr:edit`, `gh:pr:assign`                  | Shows and edits a pull request                                                                        |
| `vk gh:pr:review:merge <n> --body-file <file>`                   | Reviews a green pull request, merges it and finishes its branch                                       |
| `vk gh:pr:dependabot`                                            | Lists, merges or closes the pull requests of Dependabot                                               |
| `vk gh:run:watch`, `gh:run:logs`, `gh:run:rerun`                 | Workflow runs                                                                                         |
| `vk gh:release:status v1.2.0`                                    | The workflow run and GitHub Release of a tag                                                          |
| `vk gh:label:sync`                                               | Creates and updates the labels in `.github/labels.json`                                               |
| `vk npm:deps:add`, `remove`, `update`, `outdated`                | Dependencies                                                                                          |
| `vk npm:pack:smoke`                                              | Checks the files of the package without publishing it                                                 |
| `vk npm:publish:local`, `npm:trust`, `npm:release`               | Reserves the name, sets up Trusted Publishing, and publishes                                          |

Do not run `npm:publish:local`, `npm:trust` or `npm:release` unless a maintainer asked you to. Trusted Publishing is bound to `.github/workflows/release.yml`. A fix for an old line gets a tag such as `line-v1`, so `latest` stays on the highest version.

Hooks and GitHub Actions use the same commands. CI does not publish.

## 📁 `.devenv` layout

```text
.devenv/devenv.json          The config of vk: tasks, hooks and runtimes
.devenv/prepare.mjs          Runs after an install: commit template and TypeDoc patch
.devenv/lib/                 Shared helpers of the scripts below
.devenv/deps/layout/         layout:check
.devenv/deps/typedoc/        typedoc:build, and the patch for minimatch 11
.devenv/tools/cli/           cli:export
.devenv/tools/npm/publish/   npm:deprecate:reservation
```

Only scripts that `vk` does not have stay here. `vk config validate` checks `devenv.json`, and `vk run` lists its tasks. To change what `check` or a hook runs, edit `tasks` or `hooks` in that file.

## 🐶 Prepare lifecycle

`npm run prepare` also runs by itself after `npm clean-install` and `npm install`:

1. `husky` installs the hooks in `.husky/`.
2. `vk git:setup` sets the local `commit.template`.
3. The TypeDoc patch for minimatch 11 goes in.

It never signs in to anything and changes nothing on GitHub or npm.

## 🚀 Setup (after clone)

`npm run setup` runs `npm clean-install`, then `npm run check`. When a tool is missing, `vk doctor` says how to fix it.

## 💬 Commit messages

Commitlint uses Conventional Commits (`configs/commitlint.config.js` extends `@commitlint/config-conventional`).

Subject types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

```text
docs(github): expand the security policy

Explain private vulnerability reporting in numbered steps.
Keep each body line at 100 characters or fewer.
```

Rules that reject a commit:

- The subject must match `type(scope): subject` or `type: subject`.
- Each **body** line must be **100 characters or fewer**. Wrap the body yourself. Commitlint does not wrap it for you.

`prepare` sets local `commit.template` to `.github/COMMIT_TEMPLATE/commit.txt`. Confirm with:

```bash
git config --local --get commit.template
```

The command should print `.github/COMMIT_TEMPLATE/commit.txt`. Lines in that file that start with `#` are comments. Git removes them when you save the message.

## 🪝 Husky hooks

Hooks install through `prepare`. `vk` runs the commands under `hooks` in `.devenv/devenv.json`.

| Hook         | What it runs                                                            |
| ------------ | ----------------------------------------------------------------------- |
| `pre-commit` | Refuses a commit on `main` or `develop`, then `lint-staged` and `check` |
| `commit-msg` | `commitlint` on the message                                             |
| `pre-push`   | Refuses a push to `main` or `develop`, then `check`                     |

Skip every hook for a single command:

```bash
HUSKY=0 git commit -m "docs: note a local exception"
```

```bash
HUSKY=0 git push
```

Use that only when a maintainer agrees. Do not edit files under `.husky/_/`. Those files belong to the Husky package. Do not `source` `.husky/_/husky.sh`.

## 🐛 Open an issue

Blank issues are off (`.github/ISSUE_TEMPLATE/config.yml`). GitHub only offers the templates.

| Kind            | YAML form (website chooser) |
| --------------- | --------------------------- |
| Defect          | `bug_report.yml`            |
| Contract change | `feature_request.yml`       |
| Tooling or docs | `chore_docs.yml`            |

The YAML form is the interactive page. On submit, GitHub turns each field label into a Markdown heading. This template uses forms only (no Markdown twin cards).

Security and conduct reports do not use these templates. Use `.github/SECURITY.md`.

## 🏷️ Labels

The template applies the type label. Do not also invent a label name.

1. Bug report: the YAML form applies `🐞 Bug Report`. Every form also applies `📥 Needs Triage`, which a maintainer removes after triage.
2. Feature request: the YAML form applies `✨ Feature Request`.
3. Chore or docs: the YAML form applies `🧹 Chore`. Add `📚 Documentation` by hand when the change is docs and not tooling.
4. Security hardening: the YAML form applies `🧹 Chore` and `🔥 Priority: High`, for hardening that is safe to discuss in public.
5. Do not open a public issue for a vulnerability or a conduct report, and do not add a security label. Use `.github/SECURITY.md`.
6. Maintainers apply Status, Priority, and Git Flow labels. Contributors do not need to set those.
7. `good first issue` and `help wanted` are the exact names GitHub's Contribute and help-wanted views read (no emoji prefix). Dependabot applies `🔗 Dependencies`, opens branches under `dependabot/`, and targets **`develop`** (never `main`) so bumps follow Git Flow into a normal release. The `target-branch: "develop"` setting must live on **`main`** (Dependabot reads the default branch only); change it on `develop` first, then promote via **`release/*` → `main`** (or hotfix)—never a `develop` → `main` sync.

The full set lives in `.github/labels.json`. `vk gh:label:sync` creates and updates those labels, and keeps labels that are not in the file.

## 🔀 Open a pull request

Add a changeset (`vk changeset:add`), then run the matching **publish** command, for example `vk gf:feature:publish --title "✨ FR: Add login" --body-file .git/pr-body.md`. It pushes the branch and opens the pull request, which closes the issue of the branch. A change to docs or chores only can go without a changeset: `--allow-no-changeset`. Fill these sections:

1. **Summary.** Why the change is needed (required; HTML comments alone do not count).
2. **Linked issues.** Keep `Closes #123`. GitHub closes issues only from the default branch, so `finish` closes the issue of a change that goes into `develop`.
3. **Test plan.** Commands you ran. Code changes should include `npm run check`.
4. **Checklist.** Conventional Commits, public contract notes, and docs.

Wait for the `ci` workflow. It runs `npm run check` on the pull request. After the merge, run the matching **finish** command. Full procedures for each Git Flow type are in [HOW-TO.md](HOW-TO.md).

## ✅ Required check

Before you ask for review, run the same gate CI runs:

```bash
npm run check
```

That command typechecks, checks formatting, lints, checks layout, runs tests, then rebuilds `dist/`. It does not collect coverage. Coverage is optional:

```bash
npm run vitest:coverage
```

## 🧩 Maintaining the blueprint

The init CLI lives in `src/cli/`. The other `@itsaorg` blueprints ship the same CLI: after a change, I copy the compiled CLI into each of them with `npm run tsc:build && npm run cli:export -- ../<blueprint>`. At run time the CLI reads the `package.json` of the blueprint it ships in.

A template can ask its own init questions. It declares them in `package.json` under `blueprint.options`:

```json
"blueprint": {
  "private": true,
  "options": [
    {
      "name": "mode",
      "question": "Static export or Next.js server?",
      "choices": ["static", "server"],
      "default": "static",
      "remove": { "server": ["src/app/static-only/"] }
    }
  ]
}
```

The CLI asks each question (or takes `--mode server`, or the default with `--yes`). Files under `.blueprint/<name>/<choice>/` replace or add to the base files for that answer, and `remove` lists paths that answer leaves out (a trailing `/` means a folder). `.blueprint/` itself is never copied.

Open items I track for the blueprint:

- Extra support links in SUPPORT (Discord or a forum) once they exist
- An optional Changesets GitHub Action that keeps the version-branch rules
- A Node matrix in CI if `engines.node` ever allows more than one major
- Removing the `minimatch` override and the TypeDoc patch once upstream supports minimatch >=11.0.1

## 📘 How-to FAQ

Step-by-step, command-by-command guides (clone, issues, Git Flow finish via pull request) are in [HOW-TO.md](HOW-TO.md).

# How-to FAQ

Command-by-command guides for this repository. Reference details (script table, hooks, labels) stay in [CONTRIBUTING.md](CONTRIBUTING.md).

The guides write `vk <command>`. That works after `npm install --global @itsaorg/vishwakarma`. Without it, run `npm run vk -- <command>`.

## 🗂️ Table of contents

- [How-to FAQ](#how-to-faq)
  - [🗂️ Table of contents](#️-table-of-contents)
  - [🖥️ What do I do before cloning?](#️-what-do-i-do-before-cloning)
  - [🌱 What do I do after cloning?](#-what-do-i-do-after-cloning)
  - [🔄 What does `npm prepare` run?](#-what-does-npm-prepare-run)
  - [🎫 When do I open which issue?](#-when-do-i-open-which-issue)
  - [📌 What do I do after the issue exists?](#-what-do-i-do-after-the-issue-exists)
  - [🧭 Who owns Start / Publish / Finish?](#-who-owns-start--publish--finish)
  - [🤖 Where do Dependabot PRs land?](#-where-do-dependabot-prs-land)
  - [🛡️ How do I bind npm Trusted Publishing?](#️-how-do-i-bind-npm-trusted-publishing)
  - [🌲 Which Git Flow branch type do I use?](#-which-git-flow-branch-type-do-i-use)
  - [💻 How do I work day to day on a topic branch?](#-how-do-i-work-day-to-day-on-a-topic-branch)
  - [🚀 How do I publish a feature or bugfix (open the PR)?](#-how-do-i-publish-a-feature-or-bugfix-open-the-pr)
  - [✨ How do I finish a feature or bugfix?](#-how-do-i-finish-a-feature-or-bugfix)
  - [📦 How do I cut a release?](#-how-do-i-cut-a-release)
  - [🚑 How do I finish a hotfix?](#-how-do-i-finish-a-hotfix)
  - [🛟 When do I use a support branch?](#-when-do-i-use-a-support-branch)
  - [📝 What is `changeset:add` vs `CHANGELOG.md`?](#-what-is-changesetadd-vs-changelogmd)
  - [⏭️ How do I skip hooks once?](#️-how-do-i-skip-hooks-once)

## 🖥️ What do I do before cloning?

Install Git, Node.js and npm first.

```bash
git --version
```

```bash
node -v
```

```bash
npm -v
```

Node must match `.nvmrc` (this repo uses Node 26).

After the install, `vk doctor` checks everything else, such as the GitHub CLI.

## 🌱 What do I do after cloning?

If this repository was created from the GitHub template, ensure **all branches** were included so `develop` exists on the remote (CI and Git Flow need it). If `develop` is missing:

```bash
git fetch origin
git checkout develop
git push -u origin develop
```

Then clone (or continue in an existing clone):

```bash
git clone <repository HTTPS URL>
```

```bash
cd <repository directory>
```

Prefer a lockfile install:

```bash
npm clean-install
```

That runs the `prepare` lifecycle (hooks and the git commit template). See [What does `npm prepare` run?](#-what-does-npm-prepare-run).

For the install and the CI gate in one step:

```bash
npm run setup
```

Use `npm install` only when a maintainer asked you to refresh `package-lock.json`.

## 🔄 What does `npm prepare` run?

`prepare` runs after every `npm clean-install` / `npm install`. Order:

1. `husky` installs the hooks in `.husky/`
2. `vk git:setup` sets the local `commit.template`
3. The TypeDoc patch for minimatch 11 goes in

You can run it again at any time. It never signs in to anything and changes nothing on GitHub or npm.

## 🎫 When do I open which issue?

Blank issues are off. Use the GitHub chooser:

| Situation                                   | Template                                                         |
| ------------------------------------------- | ---------------------------------------------------------------- |
| Defect in published or in-progress behavior | 🐞 Bug report (`🐞 BUG: <summary>`)                              |
| New or changed public contract              | ✨ Feature request (`✨ FR: <summary>`)                          |
| Tooling, docs, or maintenance               | 🧹 Chore or docs (`🧹 CHORE: <summary>`, `📘 DOCS: <summary>`)   |
| Hardening that is safe to discuss openly    | 🛡️ Security hardening (`🛡️ SEC: <summary>`)                      |
| Vulnerability or conduct                    | Do **not** use public issues — follow [SECURITY.md](SECURITY.md) |

Every form and the pull request template share one layout: a unique emoji on every heading, a table of contents, and a Mermaid diagram of the path from issue to merge. On submit, GitHub turns each field label into a heading of the issue body.

The template applies the type label. Maintainers set Status, Priority, and Git Flow labels.

## 📌 What do I do after the issue exists?

Start a branch with the number of the issue in front of its name:

```bash
vk gf:feature:start 42-add-login
```

`vk` fetches `develop` from GitHub and starts from there, so you don't have to pull first. It stops when tracked files have changes, or when the issue is closed or missing. Use `bugfix` the same way.

| Option       | What it does                                                      |
| ------------ | ----------------------------------------------------------------- |
| `--issue 42` | Links an issue that is not in the name, for example for a release |
| `--no-issue` | Starts without an issue                                           |
| `--worktree` | Puts the branch in its own folder outside the repo                |

No issue yet? `vk gh:issue:create --title "✨ FR: Add login" --body-file issue.md` creates one and suggests the branch name.

## 🧭 Who owns Start / Publish / Finish?

| Command     | Owns                                                                          | Does not own               |
| ----------- | ----------------------------------------------------------------------------- | -------------------------- |
| **Start**   | Issue check, newest base, branch or worktree                                  | Push, pull requests, merge |
| **Publish** | Changeset check, push, pull request                                           | Merge, branch delete       |
| **Finish**  | Closes the issue, removes the branch and worktree. Merges only with `--merge` | Opening pull requests      |

## 🤖 Where do Dependabot PRs land?

Dependabot reads `.github/dependabot.yml` from the **default branch (`main`) only**. Keep `target-branch: "develop"` on **`main`**. Edit the config on a topic branch into **`develop`**, then promote it with a **`release/*` → `main`** cut (or a **`hotfix/*`** if production is blocked)—never a `develop` → `main` sync PR. With that config, Dependabot opens version-update PRs against **`develop`**. Merge them like other integration work, then cut a release so bumps reach `main`. Do not retarget Dependabot to `main`.

Ops checklist:

1. Confirm the live config on **`main`** still has `target-branch: "develop"` (Dependabot ignores the file on other branches for scheduling).
2. Review and merge Dependabot PRs into **`develop`** with `vk gh:pr:dependabot merge <n>` (same merge-commit policy as other PRs).
3. Promote dependency bumps to production only via **`release/*` → `main`** (or **`hotfix/*`** when production is blocked).
4. Never open a sync PR from `develop` into `main`, and never retarget Dependabot updates at `main`.

## 🛡️ How do I bind npm Trusted Publishing?

Tag-triggered publishes use GitHub Actions OIDC against `.github/workflows/release.yml`. The workflow filename is part of the trust binding—do not rename it without updating npm.

1. Authenticate locally (`npm whoami` must succeed), then run:

```bash
vk npm:trust
```

Add `--dry-run` to see which repo and workflow it links first.

2. On the package page at npmjs.com, confirm the Trusted Publisher is this GitHub repo and workflow **`release.yml`**.
3. Cut a release onto `main`, then `vk git:tag:version --push`. `release.yml` runs `check`, publishes with provenance via OIDC, and creates the GitHub Release (the Release step still runs if publish fails after `check` succeeded).
4. Verify: `npm view <pkg> dist-tags` and the GitHub Release for the tag.

Emergency fallback when OIDC publish fails (E404/E401) after a green `check`: keep the GitHub Release, then republish that exact version with a **valid** automation token. Confirm `npm whoami` first. Write the token only into a local or runner `.npmrc` / env (`NODE_AUTH_TOKEN` / `NPM_TOKEN`)—never commit tokens or paste them into the repo. Prefer fixing Trusted Publishing so the next tag uses OIDC again; do not wire `NPM_TOKEN` into `release.yml` as the default path.

## 🌲 Which Git Flow branch type do I use?

| Type       | When                                   | Merges toward                                        |
| ---------- | -------------------------------------- | ---------------------------------------------------- |
| `feature/` | New work from an issue                 | `develop` via pull request                           |
| `bugfix/`  | Non-production defect while developing | `develop` via pull request                           |
| `release/` | Stabilize a version cut                | `main` (and keep `develop` current) via pull request |
| `hotfix/`  | Production fix on `main`               | `main`, then ensure `develop` gets the fix           |
| `support/` | Long-lived maintenance line            | That support line via pull request                   |
| `develop`  | Integration branch                     | Do not commit product work directly here             |
| `main`     | Production line                        | Do not commit product work directly here             |

Tags use the `v` prefix (for example `v0.1.0`).

## 💻 How do I work day to day on a topic branch?

Edit under `src/` (and tests), and run the gate:

```bash
npm run check
```

When the published package should bump, add a changeset. It asks for the version step, a summary and the points:

```bash
vk changeset:add
```

Commit with Conventional Commits. The hooks run `lint-staged`, `check` and `commitlint`:

```bash
vk git:commit --all --message "feat: add login"
```

When `develop` moved on, bring it into your branch:

```bash
vk git:sync:base
```

## 🚀 How do I publish a feature or bugfix (open the PR)?

Write the text of the pull request from the template into a file under `.git/`, so it can't be committed by accident. Then publish:

```bash
vk gf:feature:publish --title "✨ FR: Add login" --body-file .git/pr-body.md
```

It checks that the branch has a changeset, pushes, and opens the pull request into `develop`. For docs, chores or anything else without a version step:

```bash
vk gf:feature:publish --allow-no-changeset --body-file .git/pr-body.md
```

`--draft`, `--label` and `--assignee` work as you'd expect. To change the text later, use `vk gh:pr:edit <n> --body-file .git/pr-body.md`. For a bugfix, use `vk gf:bugfix:publish`.

Do **not** use `git flow feature finish`. That merges locally and skips CI.

## ✨ How do I finish a feature or bugfix?

Wait for the checks:

```bash
vk gh:pr:checks 25 --watch
```

Review and merge with one command. It approves, or comments when the pull request is your own, because GitHub does not let you approve your own work. Then it makes a merge commit and finishes the branch:

```bash
vk gh:pr:review:merge 25 --body-file .git/review.md
```

When somebody merged it on GitHub already, only clean up. This closes the issue and removes the branch here and on GitHub:

```bash
vk gf:feature:finish
```

If you work alone, `vk gf:feature:finish --merge --allow-unapproved` merges a green pull request without a review. `--admin` uses admin rights to pass branch protection.

## 📦 How do I cut a release?

Changesets decide the version, and a git tag publishes it. Look at what is waiting:

```bash
vk changeset:status
```

Start the release from the newest `develop`. It stops when the version is not above the last tag, or when Dependabot would still update a dependency. A repo created from this template copies `main`, so stale dependencies there turn into a batch of pull requests in every new repo. Fix that with `vk npm:deps:update` on its own branch, or pass `--allow-outdated`:

```bash
vk gf:release:start <x.y.z>
```

On the release branch, turn the changesets into the version and the changelog, then commit:

```bash
vk changeset:version
```

```bash
vk git:commit --all --message "chore(release): version <x.y.z>"
```

Open the pull request into `main`:

```bash
vk gf:release:publish --title "🚀 Release: <x.y.z>" --body-file .git/pr-body.md
```

After the merge on GitHub:

```bash
vk gf:release:finish
```

Then tag `main`. The pushed tag runs `release.yml`: check, publish to npm, GitHub Release with the changelog text. The GitHub Release is created even when the publish step fails after a green check:

```bash
vk git:switch main
```

```bash
vk git:pull
```

```bash
vk git:tag:version --push
```

```bash
vk gh:release:status v<x.y.z> --watch
```

**Mandatory:** bring `main` back into `develop`:

```bash
vk gf:release:backmerge
```

A version below the highest one on npm gets the tag `line-v<major>` instead of `latest`.

## 🚑 How do I finish a hotfix?

A hotfix starts from `main` and is almost always a **patch**:

```bash
vk gf:hotfix:start <x.y.z>
```

Fix it, then add and apply the changeset:

```bash
vk changeset:add
```

```bash
vk changeset:version
```

```bash
vk git:commit --all --message "fix: <what you fixed>"
```

```bash
vk gf:hotfix:publish --body-file .git/pr-body.md
```

After the merge, run `vk gf:hotfix:finish`, then tag `main` and run `vk gf:release:backmerge` as for a release, so `develop` gets the fix too.

## 🛟 When do I use a support branch?

Use `support/<name>` for a long-lived maintenance line that must stay separate from current `develop` work. Start it from a tag or commit. Day-to-day maintenance opens feature and bugfix pull requests **into that support branch**.

```bash
vk gf:support:start 1.x v1.2.0
```

```bash
vk gf:support:publish --base main --allow-no-changeset
```

After the merge, when you retire the line:

```bash
vk gf:support:finish
```

## 📝 What is `changeset:add` vs `CHANGELOG.md`?

`vk changeset:add` writes a note under `.changeset/` with the version step and what changed. It does **not** edit `package.json` or `CHANGELOG.md`, and it works on feature, bugfix, hotfix and support branches.

`vk changeset:version` works on `release/*` and `hotfix/*`. It moves the notes into `CHANGELOG.md`, sets the version in `package.json` and `package-lock.json`, and deletes the notes. It stops at a note without emojis or lists, unless you pass `--allow-plain`.

`vk changeset:notes v1.2.0` prints the changelog text of one version. The release workflow puts it on the GitHub Release page.

## ⏭️ How do I skip hooks once?

Only with maintainer agreement:

```bash
HUSKY=0 git commit -m "docs: note a local exception"
```

```bash
HUSKY=0 git push
```

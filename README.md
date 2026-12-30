# @itsaorg/ts-blueprint

[![CI](https://github.com/itsaorg/ts-blueprint/actions/workflows/ci.yml/badge.svg)](https://github.com/itsaorg/ts-blueprint/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/@itsaorg/ts-blueprint.svg)](https://www.npmjs.com/package/@itsaorg/ts-blueprint)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-0A66C2.svg)](https://itsaorg.github.io/ts-blueprint/)

A TypeScript library template with everything a new package needs on day one: strict TypeScript on Node.js 26, ESLint, Prettier, Vitest, TypeDoc, Husky hooks, Changesets, Git Flow with [`vk`](https://github.com/itsaorg/vishwakarma), CI, and an npm release workflow with provenance. One command scaffolds a new project from it.

## 🗂️ Table Of Contents

- [@itsaorg/ts-blueprint](#itsaorgts-blueprint)
  - [🗂️ Table Of Contents](#️-table-of-contents)
  - [📋 Requirements](#-requirements)
  - [🚀 Quick start](#-quick-start)
  - [🧰 Init CLI options](#-init-cli-options)
  - [🏗️ Or use it as a GitHub template](#️-or-use-it-as-a-github-template)
  - [📦 What you get](#-what-you-get)
  - [⌨️ Everyday commands](#️-everyday-commands)
  - [🚢 Publishing your package](#-publishing-your-package)
  - [⚙️ GitHub settings for your new repo](#️-github-settings-for-your-new-repo)
  - [🙋 Help](#-help)
  - [🤝 Contributing](#-contributing)
  - [📄 License](#-license)

## 📋 Requirements

- Node.js 26 (`.nvmrc` pins the major)
- npm, which ships with Node.js
- Git

`vk` comes with the project, so there is nothing else to install.

## 🚀 Quick start

```bash
npx @itsaorg/ts-blueprint init my-lib
```

The CLI asks for the folder, the npm package name, a description, the author and the GitHub `owner/repo`. Press Enter to accept each default. Then it:

```mermaid
flowchart LR
    Q["❓ Questions"] --> F["⬇️ Template at its version tag"]
    F --> S["🏗️ Copy the files"]
    S --> P["📦 package.json gets your identity"]
    P --> G["🌱 git repo with main + develop"]
    G --> I["📥 npm run setup"]
```

When it finishes:

```bash
cd my-lib
npm run check
```

`npm run check` runs the same gate as CI: typecheck, format, lint, layout, tests and build. Write your code under `src/` and your tests under `tests/`.

## 🧰 Init CLI options

| Option                                                            | What it does                                                                                          |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `-y`, `--yes`                                                     | Takes every default and asks nothing                                                                  |
| `--name <n>`, `--description <d>`, `--author <a>`, `--repo <o/r>` | Gives the answers up front                                                                            |
| `--dry-run`                                                       | Shows what would change and writes nothing                                                            |
| `--force`                                                         | Replaces files that differ from the template                                                          |
| `--no-git`                                                        | Does not create the git repo                                                                          |
| `--no-install`                                                    | Does not run `npm run setup`                                                                          |
| `--ref <ref>`                                                     | Copies another template tag or branch (default: the CLI's own version)                                |
| `--<option> <choice>`                                             | Answers a question a template adds, such as `--mode server` in nextjs-blueprint (`--help` lists them) |
| `-h`, `--help` / `-v`, `--version`                                | Shows help or the version                                                                             |

It is safe to run again in the same folder: files that already match are skipped, and files you changed are kept unless you pass `--force`. The new project gets the template files only, not the template's git history, pending changesets, docs site or the CLI itself.

## 🏗️ Or use it as a GitHub template

1. Open [itsaorg/ts-blueprint](https://github.com/itsaorg/ts-blueprint) and click **Use this template** → **Create a new repository**.
2. Tick **Include all branches**, so `develop` comes along.
3. Clone your new repository and install:

```bash
git clone <your-repo-url>
cd <your-repo>
npm run setup
```

4. Replace the blueprint identity before you publish:

| File                   | What to change                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| `package.json`         | `name`, `description`, `keywords`, `repository.url`, `bugs`, `homepage`, `author`, `funding` |
| `package-lock.json`    | Refresh with `npm install` after renaming `package.json`                                     |
| `NOTICE`               | Package name and one-line description                                                        |
| `CHANGELOG.md`         | Clear it for your first release                                                              |
| `.github/CITATION.cff` | Title, authors, `repository-code`, `url`                                                     |
| `.github/FUNDING.yml`  | Your sponsors handle                                                                         |
| `.github/CODEOWNERS`   | Your owners or team                                                                          |
| `.github/SUPPORT.md`   | Links to your repository                                                                     |
| `configs/typedoc.json` | `"name"`                                                                                     |

The init CLI does most of this for you, so it is the shorter path.

## 📦 What you get

```text
src/                Your library code (the package entry is dist/)
tests/              Unit and consumer tests (Vitest)
configs/            ESLint, Prettier, Vitest, TypeDoc and tsconfig pieces
.devenv/            devenv.json, the config of vk
scripts/            The few scripts of this template that vk does not have
.github/            CI and release workflows, issue forms, PR template, labels
.husky/             Git hooks: guard main and develop, format, lint and run the full gate
.changeset/         Changesets for versioning
docs/               TypeDoc site for GitHub Pages
```

## ⌨️ Everyday commands

| Command                            | What it does                                                 |
| ---------------------------------- | ------------------------------------------------------------ |
| `npm run setup`                    | Installs, then runs `check`                                  |
| `npm run check`                    | The full gate: typecheck, format, lint, layout, tests, build |
| `npm run vitest:run`               | Runs the tests                                               |
| `npm run prettier:write`           | Formats the code                                             |
| `npm run typedoc:build`            | Rebuilds the API docs in `docs/`                             |
| `vk gf:feature:start 12-add-login` | Starts a feature branch for issue 12                         |
| `vk changeset:add`                 | Records a change for the next version                        |
| `vk gf:feature:publish`            | Pushes the branch and opens the pull request                 |
| `vk gf:feature:finish`             | Cleans up after the merge                                    |
| `vk doctor`                        | Checks the machine, with a fix for each problem              |

Every tool comes with the project, so you never need a global TypeScript, ESLint or Vitest. For a plain `vk`, install it once with `npm install --global @itsaorg/vishwakarma`: it hands over to the version your project pins. Without that, run `npm run vk -- <command>`. Your project's `.github/CONTRIBUTING.md` lists every command and the full branch and release flow.

## 🚢 Publishing your package

1. Reserve the npm name once from your machine: `vk npm:publish:local`. It publishes a `0.0.0` placeholder.
2. Link npm Trusted Publishing to your repo's release workflow: `vk npm:trust`.
3. Release through Git Flow: `vk gf:release:start <version>`, `vk changeset:version`, `vk git:commit`, `vk gf:release:publish`, and `vk gf:release:finish` after the merge. On `main`, `vk git:tag:version --push` pushes the `v*` tag, which publishes to npm with provenance and creates the GitHub Release. `vk gf:release:backmerge` brings `main` back into `develop`.
4. Mark the placeholder as deprecated: `npm run npm:deprecate:reservation`.

## ⚙️ GitHub settings for your new repo

These live in GitHub, not in git:

- [ ] Protect `main` and `develop` with `vk gh:org:ruleset`, and require the `ci` check
- [ ] Turn on GitHub Pages from `/docs` on `main`, if you want the API docs online
- [ ] Set the description, topics and homepage
- [ ] Turn on Discussions, if you want the discussion forms
- [ ] Sync the labels: `vk gh:label:sync`

## 🙋 Help

- [How-to guides](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Security policy](.github/SECURITY.md)
- [API docs](https://itsaorg.github.io/ts-blueprint/)

## 🤝 Contributing

See [CONTRIBUTING](.github/CONTRIBUTING.md).

## 📄 License

[Apache-2.0](LICENSE). Please follow the [Code of Conduct](.github/CODE_OF_CONDUCT.md) and cite it with [CITATION.cff](.github/CITATION.cff).

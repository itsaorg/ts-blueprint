---
"@itsaorg/ts-blueprint": minor
---

✨ Use vk instead of the devenv scripts

- [✨ Added](#-added)
- [🔧 Changed](#-changed)
- [🗑️ Removed](#️-removed)
- [📌 Good to know](#-good-to-know)

#### ✨ Added

- 🧰 `@itsaorg/vishwakarma` (`vk`) is a dev dependency, and `.devenv/devenv.json` holds the tasks and hooks of the repo
- 🏗️ A project made with `init` starts on `vk`, with its own name in `devenv.json`
- 🛡️ The Git hooks refuse a direct commit or push to `main` and `develop`
- 📝 The GitHub Release page shows the changelog text of its version

#### 🔧 Changed

- 🌿 Git, Git Flow, GitHub, npm and changeset commands run as `vk <command>`, or `npm run vk -- <command>`
- 📁 The few scripts that `vk` does not have moved from `.devenv/` to `scripts/`
- 🐶 An install no longer signs in to GitHub or npm, and no longer syncs labels
- 🏷️ `vk gh:label:sync` keeps labels that are not in `labels.json`; the old script deleted them

#### 🗑️ Removed

- 🗑️ The `git:*`, `gf:*`, `gh:*` and `changeset:*` scripts in `package.json`, and the `npm:*` ones except `npm:deprecate:reservation`
- 🌊 Git Flow AVH is not needed any more

#### 📌 Good to know

- 📌 Projects made with an older version keep their scripts and go on working

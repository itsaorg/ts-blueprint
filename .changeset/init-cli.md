---
"@itsaorg/ts-blueprint": minor
---

I added an interactive init CLI: `npx @itsaorg/ts-blueprint init my-lib` asks for the folder, package name, description, author and GitHub repo, copies the template at its own version tag, gives `package.json` the new identity, and can create a git repo on `main` and `develop` and run `npm run setup`. It is safe to run again: matching files are skipped and changed files are kept unless `--force` is passed. `--yes` and `--dry-run` are supported.

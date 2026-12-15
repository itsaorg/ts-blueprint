---
"@itsaorg/ts-blueprint": minor
---

I added `npm run gh:pr:review:merge -- <n> --body-file <path> [--admin] [--no-merge] [--dry-run]`. It submits a review (an approval, or a comment review when GitHub refuses to let the author approve), switches to the PR's head branch, and merges it through `gf:<feature|bugfix|hotfix>:finish -- --allow-unapproved --pr <n> --merge`, with `--admin` when asked.

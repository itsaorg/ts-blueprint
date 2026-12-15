---
"@itsaorg/ts-blueprint": minor
---

I gave every issue form and the pull request template one layout: a unique emoji on every heading, a table of contents and a Mermaid flow from issue to merge. Issue titles are now `✨ FR:`, `🐞 BUG:`, `🧹 CHORE:` and the new `🛡️ SEC:` form, and every form adds `📥 Needs Triage`. Branch names must be `feature/<issue>-<slug>` with a kebab-case slug of at most 50 characters, built from the title without its prefix. `npm run git:commit` is new.

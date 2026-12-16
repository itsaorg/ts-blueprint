---
"@itsaorg/ts-blueprint": minor
---

The init CLI can ask a template's own questions. A template declares them in `package.json` under `blueprint.options` (name, question, choices, default, and paths each choice leaves out), and ships overlay files under `.blueprint/<option>/<choice>/`. Each option is also a `--<option> <choice>` flag, `--yes` takes the defaults, and `--help` lists them.

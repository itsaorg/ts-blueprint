---
"@itsaorg/ts-blueprint": patch
---

Refresh every dependency to its newest version inside its major, so repos created from this template start without a batch of Dependabot pull requests, and add the npm:deps:outdated, npm:deps:update and npm:deps:remove scripts. `gf:release:start` now runs `npm:deps:outdated -- --strict` and refuses a release while Dependabot would still open pull requests, so `main` never carries that debt into a new repo (`--allow-outdated` skips it).

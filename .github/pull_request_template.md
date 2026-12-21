## What and why

<!-- One or two sentences: what changes and why. Link the issue if there is one. -->

## How it was tested

- [ ] A failing test came first (for a bug: a test that reproduces it)
- [ ] `npm run verify` passes (types, lint, duplication, coverage ≥ 80% per file, build, single-file gate)
- [ ] Opened `dist/index.html` in a browser, if the page changed

## Checklist ([AGENTS.md](../AGENTS.md))

- [ ] Pre-commit review done (rule 6): findings fixed, or explained below
- [ ] Still one self-contained file: no external URLs, nothing in `public/`
- [ ] No new dependency, or it removes more than it adds and is worth its bytes (rule 3)
- [ ] Size warnings from `npm run verify` reduced, or explained below
- [ ] README / AGENTS.md / `skills/single/SKILL.md` updated if a command, convention or rule changed
- [ ] If it applies to every template: merged into the `react`, `svelte` and `vue` branches too (or say so below)

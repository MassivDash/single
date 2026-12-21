# Contributing to Single

Thanks for helping. Single is a template, so every change here reaches every report someone builds from it: small, well-tested changes are the ones that get merged.

## Where things live

| Repository                                                              | What                                                                                                           |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| [MassivDash/single](https://github.com/MassivDash/single)               | the template (`main` = vanilla TypeScript; `react`, `svelte`, `vue` branches) and the agent skill in `skills/` |
| [MassivDash/create-single](https://github.com/MassivDash/create-single) | the `npm create single` CLI                                                                                    |

## Setup

```bash
nvm use        # Node 24 (.nvmrc). No nvm? AGENTS.md says how to get it
npm ci         # also installs the git hooks
npm run test:watch
```

## How changes are made

[AGENTS.md](AGENTS.md) holds the rules, for people and AI agents alike. They are mandatory. In short:

- **Test first.** No production code without a failing test that needs it; a bug fix starts with a test that reproduces it.
- **Layers point inward:** wiring → UI → logic. Pure logic never touches the DOM, the network or the clock.
- **YAGNI.** No options, dependencies or abstractions that nothing uses today.
- **Coverage ≥ 80% in every file, no duplication.** The git hooks run `npm run check` on commit and `npm run verify` on push. Never bypass them or loosen a gate.
- **One file out.** `dist/index.html` must stay self-contained: no external URLs, no `public/` files.
- **Review your own diff** before each commit, as the hard-to-please manager in rule 6.

A change to something shared by every template (the build, the dist gate, the data import, AGENTS.md, the skill) goes to `main` first, then gets merged into `react`, `svelte` and `vue`. Say in the PR if you'd like a maintainer to do that merge.

## Pull requests

1. Fork, then branch from `main` (or from the framework branch the change is for).
2. Keep a PR to one concern, with commits that say _why_.
3. Fill in the PR template. CI must pass: it runs `npm run verify`, and the Node setup and skill install scripts on Linux, macOS and Windows.

## Reporting a bug

Open an issue with what you ran or asked the agent for, what you expected, what happened, your OS and `node -v`. For a wrong `dist/index.html`, attach the output of `npm run verify`.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).

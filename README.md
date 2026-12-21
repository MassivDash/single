# Single: React template

**Keep the source in many small files. Ship one HTML file.**

Single is a template, by [spaceout.pl](https://spaceout.pl), for building reports, documents, dashboards and workflows that are shared as **one self-contained HTML file**, while the work behind them stays maintainable, testable and cheap to change with AI agents.

## Why Single exists

Across corporate teams, the way reports and ideas get shared is changing. Project managers, directors and other non-technical colleagues are moving away from online tools and toward **single HTML files**: reports, proposals, written deliverables, process workflows. AI coding agents such as Claude Code and Antigravity made this possible: describe what you want, get a polished page you can attach to an email or drop into a chat.

The trouble starts with the second request. Nobody expects these colleagues to know software engineering practice, so every iteration and fix is made directly in that one big file:

- **It wastes tokens.** For every change, the agent has to read, and often rewrite, a file of thousands of lines. The cost of a fix grows with the size of the report, not the size of the fix.
- **Updates get harder over time.** Styles, data, text and logic are tangled together, so a small change in one place breaks something unrelated in another. Nothing checks that it still works.
- **It doesn't scale.** No tests, no history of what changed and why, no reuse between reports. Every new deliverable starts from scratch, and every revision is a gamble.

Single is the answer to that.

## How Single solves it

- **Small files in, one file out.** The source is split into small, focused files: content, components, logic, styles. An agent edits only the part a change touches, so a fix costs what the fix is worth. One command (`npm run build`) still produces exactly the deliverable people expect: `dist/index.html`, one file that opens offline and makes no network requests.
- **Engineering discipline built in.** [AGENTS.md](AGENTS.md) gives every AI agent working here a professional workflow: test-driven development, separation of concerns, YAGNI, at least 80% test coverage, no copy-paste, and a strict code review before every commit. Git hooks enforce the checkable parts, so the agent cannot skip them.
- **Every iteration is safe to make.** Each change is a reviewed, tested commit. You can see what changed, and you can undo it.
- **Fast by default, never capped.** Critical CSS, minification and size targets (80 kB gzipped for the code, React itself is about 70 kB gzipped) keep the delivered file light enough to open instantly. Going over a target only warns: a report can be as big as its content needs.

## Templates

Every template follows the same rules, hooks and build, and bundles everything into one file (no CDN, zero network requests):

| Template  | Branch                                                       | Use it for                                   | Demo page, gzipped (code) |
| --------- | ------------------------------------------------------------ | -------------------------------------------- | ------------------------- |
| `vanilla` | [`main`](https://github.com/MassivDash/single)               | Reports, documents, dashboards (default)     | 7 kB                      |
| `svelte`  | [`svelte`](https://github.com/MassivDash/single/tree/svelte) | Interactive tools, smallest framework output | 24 kB                     |
| `vue`     | [`vue`](https://github.com/MassivDash/single/tree/vue)       | Interactive tools, teams that know Vue       | 32 kB                     |
| `react`   | [`react`](https://github.com/MassivDash/single/tree/react)   | Interactive tools, teams that know React     | 73 kB                     |

Measured on the built demo page; each framework branch has a code size target to match.

```bash
npm create single@latest my-report                       # vanilla
npm create single@latest my-tool -- --template react     # or svelte, vue
```

## For the person asking for the deliverable

You don't need to know any of the tooling below.

1. Open this folder in your AI coding tool (Claude Code, Antigravity, …).
2. Describe what you want, in plain words: the report, the audience, the data, the look.
3. The agent follows [AGENTS.md](AGENTS.md): it builds the page from small parts, tests it and reviews its own work.
4. The agent builds the result (`npm run build`). Share the file it produces: `dist/index.html`.

For the next revision, just ask for the change. The agent works on the relevant small file, not the whole report.

**Make it automatic:** install the `single` agent skill for Claude Code, Antigravity or Codex, and the agent will start every new HTML report from this template by itself:

```bash
curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/install.sh | bash
```

See [skills/README.md](skills/README.md) for details. To start a project by hand instead, run `npm create single@latest my-report` (see [Templates](#templates)), or click **Use this template** on GitHub.

## Under the hood

Working on this repo, as an agent or a human? Read [AGENTS.md](AGENTS.md) first: its workflow is mandatory. To contribute to Single itself, see its [CONTRIBUTING.md](https://github.com/MassivDash/single/blob/main/CONTRIBUTING.md).

| Concern         | Tool                                                                   |
| --------------- | ---------------------------------------------------------------------- |
| Types           | TypeScript 7 (`tsc --noEmit`, strictest flags)                         |
| UI              | React 19, bundled into the file (no CDN)                               |
| CSS             | Tailwind CSS v4 (scans only `index.html` + `src/`)                     |
| Bundle          | Vite 8 → `scripts/lib/single-file.ts` inlines everything into one file |
| Critical CSS    | beasties picks rules used by the static shell → `<style>` in `<head>`  |
| Lint and format | Biome                                                                  |
| Unit tests      | Vitest + happy-dom, coverage ≥ 80% per file enforced                   |
| Duplication     | jscpd (`.jscpd.json`), any clone fails the check                       |
| Build gate      | `scripts/check-dist.ts`: single file, no external refs; size warnings  |
| Git hooks       | simple-git-hooks: pre-commit = `check`, pre-push = `verify`            |

## Use

```bash
nvm use            # Node 24 (see .nvmrc; engine-strict is on). No Node or no nvm? See AGENTS.md
npm install        # also installs the git hooks
npm run dev        # dev server with HMR
npm run verify     # typecheck + lint + test + build + dist gate
```

The output is `dist/index.html`. Open it from disk, email it, put it on any static host.

## Scripts

| Script                             | Does                                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| `dev`                              | Vite dev server                                                              |
| `data`                             | Import Excel/CSV/JSON from `data/source/` into `src/data/` (see Data)        |
| `build`                            | `vite build` to `.build/`, then `scripts/bundle.ts` writes `dist/index.html` |
| `typecheck` / `lint` / `format`    | tsc, Biome check, Biome fix                                                  |
| `test` / `test:watch` / `coverage` | Vitest (`test` and `coverage` enforce the 80% thresholds)                    |
| `dupes`                            | jscpd duplicate-code check                                                   |
| `check`                            | typecheck + lint + dupes + test with coverage (**pre-commit**)               |
| `check:dist`                       | dist gate with size report                                                   |
| `verify`                           | check + build + dist gate (**pre-push**)                                     |

Skip hooks in an emergency with `SKIP_SIMPLE_GIT_HOOKS=1 git commit ...`.

## How the single file is laid out

```html
<head>
  <style>/* critical CSS: rules used by the static markup in index.html */</style>
</head>
<body>
  <!-- static shell: paints immediately from the critical CSS -->
  <style>/* full stylesheet */</style>
  <script type="module">/* app bundle, runs after parsing */</script>
</body>
```

- **Put above-the-fold markup in `index.html`**, not in JS. Critical CSS is computed from that static HTML; JS-rendered markup is styled by the full sheet, which is always parsed before the module script runs, so there is no flash of unstyled content.
- The end-of-body sheet is the **full** sheet on purpose. Splitting one `@layer` across two sheets changes rule order inside it (`p-4` could beat `md:p-8`). The duplicate costs about 150 B gzipped.
- beasties' own "remaining CSS" output drops rules nested in `@layer`/`@media` (all of Tailwind v4), so `scripts/lib/critical.ts` does the split itself and is unit-tested.
- `CRITICAL=0 npm run build` turns the split off and puts all CSS in `<head>`.
- **Only used CSS ships.** Tailwind generates only the utilities you use. The build then drops its reset rules for HTML elements that appear nowhere in the shipped HTML or JS (tables, forms, `<abbr>`…), and internal CSS variables that nothing reads (`scripts/lib/purge.ts`). Unparseable selectors are always kept.

## Images

Attach images and they end up inside the one file. Put them in `src/assets/`, then reference them from `index.html` (`<img src="./src/assets/chart.webp" alt="…">`) or import them in code (`import chart from './assets/chart.webp'`). The build turns every one into a base64 `data:` URI. Compress first (WebP for photos, SVG for logos), always add `alt` text, and don't use images as CSS backgrounds: they'd be embedded twice. The full rules are in [AGENTS.md](AGENTS.md#images).

## Data

Excel (`.xlsx`), CSV and JSON files go in `data/source/` and are **never shipped as they are**. `scripts/datasets.ts` names the columns the report needs, each with a strict converter (`text`, `number`, `percent`, `date`, `oneOf`, `optional`). `npm run data` then reads only those columns, checks every cell (Excel date numbers, decimal commas, percentages, empty cells, totals rows), and writes small `src/data/*.generated.json` files. It also lists every column it left out. Everything in the HTML can be read with "view source", so hidden columns and personal data must never get that far. Source files are git-ignored by default. The full workflow is in [AGENTS.md](AGENTS.md#data).

## Budgets

Single files are shared by email and Teams, not served from a website, so size budgets are **targets, not limits**: going over one prints a warning, and the build still passes. A report can be as big as its content needs. The targets keep agents honest about every byte. They're in `package.json` → `budget`:

- **Code:** 80 kB gzipped for the code (HTML, CSS, JS; React itself is about 70 kB gzipped). The vanilla template aims for 14 kB, which fits in the first TCP round trip; a framework can't, so keep everything else lean.
- **Critical CSS:** 16 kB uncompressed (the `<head>` part); Tailwind's fixed base is about 6.5 kB of any styled page.
- **Images:** 300 kB per image and 1 MB in total (inlined size), measured separately so a photo doesn't eat the code target.
- **Email:** above 20 MB the build warns that many email systems reject attachments that big. Share it through Teams, OneDrive or SharePoint instead.

The gate **fails** only when the file wouldn't work on its own: an external resource sneaks in, a classic `<script>` blocks rendering in `<head>`, the critical CSS is missing, or `dist/` holds more than one file.

## Conventions

- Logic goes in pure functions (`src/lib/*`, `scripts/lib/*`) with `*.test.ts` next to them; content goes in `src/data/*`; UI is one small module per section in `src/sections/*`; `src/app.ts` and the CLIs (`scripts/*.ts`) only wire things together. Full layering rules are in [AGENTS.md](AGENTS.md).
- Imports use explicit `.ts` extensions (`erasableSyntaxOnly`: the build scripts run directly on Node with type stripping, no compiler step).
- Images go in `src/assets/` and are inlined as base64 `data:` URIs: see [Images](#images).
- No `public/` folder: anything there would be a second file.

## License

[MIT](LICENSE)

# Single HTML starter

Build any app into **one self-contained, minified `dist/index.html`**: no external CSS, JS, fonts or images, zero extra requests.

**Working on this repo (agents and humans): read [AGENTS.md](AGENTS.md) first.** It sets the mandatory workflow: TDD, separation of concerns, YAGNI, ≥ 80% coverage, no duplication, and a senior-manager-style review before every commit.

| Concern         | Tool                                                                  |
| --------------- | --------------------------------------------------------------------- |
| Types           | TypeScript 7 (`tsc --noEmit`, strictest flags)                        |
| CSS             | Tailwind CSS v4 (scans only `index.html` + `src/`)                    |
| Bundle          | Vite 8 → `scripts/bundle.ts` inlines everything into one file         |
| Critical CSS    | beasties picks rules used by the static shell → `<style>` in `<head>` |
| Lint and format | Biome                                                                 |
| Unit tests      | Vitest + happy-dom, coverage ≥ 80% enforced                           |
| Duplication     | jscpd (`.jscpd.json`), any clone fails the check                      |
| Build gate      | `scripts/check-dist.ts`: single file, no external refs, size budgets  |
| Git hooks       | simple-git-hooks: pre-commit = `check`, pre-push = `verify`           |

## Use

```bash
nvm use            # Node 24 (see .nvmrc; engine-strict is on)
npm install        # also installs the git hooks
npm run dev        # dev server with HMR
npm run verify     # typecheck + lint + test + build + dist gate
```

The output is `dist/index.html`. Open it from disk, email it, put it on any static host.

## Scripts

| Script                             | Does                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------ |
| `dev`                              | Vite dev server                                                          |
| `build`                            | `vite build` to `.build/`, then `scripts/bundle.ts` to `dist/index.html` |
| `typecheck` / `lint` / `format`    | tsc, Biome check, Biome fix                                              |
| `test` / `test:watch` / `coverage` | Vitest (`test` and `coverage` enforce the 80% thresholds)                |
| `dupes`                            | jscpd duplicate-code check                                               |
| `check`                            | typecheck + lint + dupes + test with coverage (**pre-commit**)           |
| `check:dist`                       | dist gate with size report                                               |
| `verify`                           | check + build + dist gate (**pre-push**)                                 |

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
- beasties' own "remaining CSS" output drops rules nested in `@layer`/`@media` (all of Tailwind v4), so `scripts/critical.ts` does the split itself and is unit-tested.
- `CRITICAL=0 npm run build` turns the split off and puts all CSS in `<head>`.

## Budgets

In `package.json` → `budget`. The default gzip budget is 14 kB: a page that size fits in the first TCP round trip (initial congestion window of 10 packets). The gate fails the push when a budget is exceeded, an external resource sneaks in, a classic `<script>` blocks rendering in `<head>`, or `dist/` holds more than one file.

## Conventions

- Logic goes in pure functions (`src/lib/*`, `scripts/lib/*`) with `*.test.ts` next to them; DOM code (`src/app.ts`) and CLIs (`scripts/*.ts`) stay thin. Full layering rules are in [AGENTS.md](AGENTS.md).
- Imports use explicit `.ts` extensions (`erasableSyntaxOnly`: the build scripts run directly on Node with type stripping, no compiler step).
- Images and fonts you `import` are inlined as `data:` URIs. Keep them small; they count against the budget.
- No `public/` folder: anything there would be a second file.

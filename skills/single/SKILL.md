---

name: single
description: Create or revise a report, document, proposal, dashboard, presentation-style page or process workflow that will be shared as ONE self-contained HTML file. Starts a new project from the Single template (github.com/MassivDash/single), which keeps the source in small tested files and builds dist/index.html. Use when someone asks for an HTML report or deliverable, or a "single HTML file", or wants to change one made with Single.
---

# Single: one-file HTML deliverables, built properly

People share reports and workflows as one HTML file. Editing that one big file on every revision wastes tokens and breaks things. Single keeps the source in small, tested files and builds the one file at the end. Your job: start from the template, then follow its rules.

Template: `https://github.com/MassivDash/single` (GitHub template repo).

## Before anything else: Node 24

Single needs Node 24 or newer. Check with `node -v` every time you start working.

If it is missing or older, **don't** install Node system-wide yourself (no `brew`, `winget`, `apt`, `choco`, installers or admin prompts) and don't send the user off to install it. Run the script that comes with this skill instead. It uses the system Node when that is new enough. Otherwise it downloads the official Node 24 from nodejs.org, verifies its checksum and unpacks it into the user's own folder (`~/.single/node`): no admin rights, nothing system-wide, shared by all Single projects. Tell the user in one line that you're doing this.

The scripts are in the `scripts/` folder next to this `SKILL.md`:

- macOS / Linux: `sh <skill folder>/scripts/get-node.sh`
- Windows (PowerShell): `powershell -NoProfile -ExecutionPolicy Bypass -File "<skill folder>\scripts\get-node.ps1"`

If the `scripts/` folder is missing (an old install of this skill), use the copies on GitHub:

- macOS / Linux: `curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/single/scripts/get-node.sh | sh`
- Windows: `$f = Join-Path $env:TEMP 'get-node.ps1'; Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/MassivDash/single/main/skills/single/scripts/get-node.ps1 -OutFile $f; powershell -NoProfile -ExecutionPolicy Bypass -File $f`

The last line it prints is `NODE_BIN=<folder>`. Shells often don't carry over between your commands, so put that folder first on `PATH` in **every** command that runs `node`, `npm` or `npx`:

- bash / zsh: `export PATH="<folder>:$PATH"; npm run check`
- PowerShell: `$env:Path = "<folder>;$env:Path"; npm run check`
- cmd: `set "PATH=<folder>;%PATH%" && npm run check`

Then confirm `node -v` prints v24 or newer.

When it doesn't work:

- **PowerShell says running scripts is disabled by group policy:** the company blocks scripts. Don't try to get around it. Tell the user they need Node 24 from their company software portal or IT.
- **Downloads fail behind a company proxy:** ask the user for the proxy address (don't guess) and set `HTTPS_PROXY` (and `HTTP_PROXY`) for the script and for `npm`. If the company mirrors nodejs.org, set `SINGLE_NODE_MIRROR` to that mirror; if it has its own npm registry, `npm config set registry <url>`.
- **`npm install` fails with `self-signed certificate in certificate chain` or `unable to get local issuer certificate`:** the company inspects HTTPS traffic. Ask the user (or IT) for the company root certificate as a `.pem` file and set `NODE_EXTRA_CA_CERTS=<path to .pem>`. **Never** turn certificate checks off (`strict-ssl=false`, `NODE_TLS_REJECT_UNAUTHORIZED=0`).
- **No internet access at all:** stop and say so. Single needs to download its packages once.
- **`git` is missing:** the project still builds, but the quality hooks can't install. Tell the user and still run `npm run check` and `npm run verify` yourself before each commit you would have made.

## 0. New project or revision?

- If the current folder (or the one the user names) already has an `AGENTS.md` that mentions **Single**, it is an existing project. Skip to step 3.
- If the user hands you only a finished `dist/index.html` or another one-file HTML page, do not edit it. Offer to rebuild it as a Single project, using the page as the content brief.
- Otherwise, create a new project (step 1).

## 1. Clarify (briefly)

Get only what you can't infer: what the deliverable is, who reads it, the data/content source, and a short folder name (kebab-case, e.g. `q3-delivery-report`). Don't ask about tooling: the template decides that.

## 2. Create the project from the template

Check the prerequisites: Node 24 (see **Before anything else** above) and `git`.

**Pick a template.** Default to `vanilla` (TypeScript, no framework). It's the smallest and right for reports, documents and dashboards. Use `react`, `svelte` or `vue` only when the user asks for one, or when the deliverable is a genuinely app-like tool with lots of interactive state. Every template bundles everything into the one file (no CDN). Measured gzipped size of the demo page: vanilla 7 kB, svelte 24 kB, vue 32 kB, react 73 kB.

```bash
npm create single@latest <name> -- --template <vanilla|react|svelte|vue>
cd <name>
```

This downloads the template, sets the package name, runs `git init` and `npm install` (which installs the git hooks). If `npm create` is unavailable, do it by hand: `git clone --depth 1 --branch <main|react|svelte|vue> https://github.com/MassivDash/single.git <name>`, then delete `.git` and `skills/`, run `git init -b main`, then `npm install`. (`vanilla` is the `main` branch.) On Windows PowerShell use the equivalents, e.g. `Remove-Item -Recurse -Force .git, skills`.

If the user wants a GitHub repo too, ask public or private first (default private), then from the project folder: `gh repo create <name> --private --source . --push`.

Then, in the new project:

1. Check `node -v` is v24 or newer (with the `PATH` from **Before anything else** if you used the script).
2. Update `description` in `package.json`; set `<title>` and the `<meta name="description">` in `index.html`.
3. Replace the README's top section (everything above `## Under the hood`) with the deliverable's name, its audience and a one-paragraph summary. Keep the rest.
4. `npm run check`, then commit: `Start <name> from the Single template`.

## 3. Follow AGENTS.md (mandatory)

Read `AGENTS.md` and `README.md` in full before writing code. Its workflow is not optional: TDD, separation of concerns, YAGNI, coverage ≥ 80%, no duplication, and the pre-commit review (rule 6) before every commit. The git hooks will block you if you skip checks. Never use `--no-verify`.

## 4. Building a report with Single

- **Remove the example app first.** Delete everything listed under **Demo code** in the project's `AGENTS.md` (it differs per template), and keep what that section says to keep. Demo code is dead code (YAGNI).
- **Above the fold goes in `index.html`:** title, subtitle, date, key summary. It paints instantly from the critical CSS, with no JS needed.
- **Data the user gives you as numbers in the chat:** typed modules in `src/data/*.ts` (e.g. `export const milestones: readonly Milestone[] = [...]`). Numbers live in one place, never repeated in prose.
- **Data files (Excel, CSV, JSON):** follow `AGENTS.md` → **Data** exactly. Save the file to `data/source/`, look at its sheets and columns, define a dataset with **only** the columns the report needs in `scripts/datasets.ts`, run `npm run data`, and type it in `src/data/`. Never paste a spreadsheet's contents into code, and never import a source file directly: everything in the HTML can be read with "view source", hidden columns included. Aggregate when the report shows totals. Before delivering, search `dist/index.html` for a value that must not be shared (e.g. an email address from the source) and tell the user what data the file contains.
- **Logic:** pure functions in `src/lib/*.ts` (totals, grouping, status, formatting), test-first.
- **Sections:** one small module per section in `src/sections/*.ts`, each rendering from data with the `h()` helper. `src/app.ts` only composes the sections.
- **Long prose:** keep it in HTML fragments, `src/content/<section>.html`, imported with `import intro from '../content/intro.html?raw'`. Only use trusted, author-written content this way, never user input.
- **Charts and diagrams:** inline SVG generated from the data modules. Add a chart library only if the user needs interactivity that SVG can't give, and it's worth its size.
- **Images the user attaches:** save them to `src/assets/`, compress them, and reference them as `AGENTS.md` → **Images** says. The build inlines them as base64, so they end up inside the one file. Always write real `alt` text from what the image shows.
- **Print:** reports get printed. Use Tailwind `print:` variants (hide navigation, avoid page breaks inside cards).
- **Accessibility:** real headings in order, tables with `<th scope>`, alt text, sufficient contrast.
- **Size: aim small, never block.** The file is shared by email and Teams, not served, so it may be as big as the content really needs. The budgets in `package.json` → `budget` (code, critical CSS, images) are targets: `npm run verify` warns when one is exceeded but still passes. Make it as small and fast as you can (compress images, no unused code or dependencies). If the content really needs more, keep it and tell the user how big the file is and why. Above 20 MB, warn them that many email systems reject attachments that big, and suggest Teams, OneDrive or SharePoint.

## 5. Verify, review, deliver

1. `npm run verify` passes (types, lint, duplication, coverage, build, single-file gate).
2. Open `dist/index.html` in a browser (or browser tool) and look at it: layout, print preview, narrow screen. Fix what looks wrong, test-first where it's logic.
3. Run the pre-commit review (AGENTS.md rule 6), fix the findings, then commit.
4. Tell the user the full path to `dist/index.html`. That's the file to share.

## Revisions

Each change request goes through the same loop: find the small source file it touches, test first, `npm run verify`, review, commit, rebuild. **Never edit `dist/index.html` by hand**; it is overwritten on every build.

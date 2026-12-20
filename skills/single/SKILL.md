---

name: single
description: Create or revise a report, document, proposal, dashboard, presentation-style page or process workflow that will be shared as ONE self-contained HTML file. Starts a new project from the Single template (github.com/MassivDash/single), which keeps the source in small tested files and builds dist/index.html. Use when someone asks for an HTML report or deliverable, or a "single HTML file", or wants to change one made with Single.
---

# Single: one-file HTML deliverables, built properly

People share reports and workflows as one HTML file. Editing that one big file on every revision wastes tokens and breaks things. Single keeps the source in small, tested files and builds the one file at the end. Your job: start from the template, then follow its rules.

Template: `https://github.com/MassivDash/single` (GitHub template repo).

## 0. New project or revision?

- If the current folder (or the one the user names) already has an `AGENTS.md` that mentions **Single**, it is an existing project. Skip to step 3.
- If the user hands you only a finished `dist/index.html` or another one-file HTML page, do not edit it. Offer to rebuild it as a Single project, using the page as the content brief.
- Otherwise, create a new project (step 1).

## 1. Clarify (briefly)

Get only what you can't infer: what the deliverable is, who reads it, the data/content source, and a short folder name (kebab-case, e.g. `q3-delivery-report`). Don't ask about tooling: the template decides that.

## 2. Create the project from the template

Check the prerequisites: `git`, and Node ≥ 22.18 (`node -v`; Node 24 recommended; with nvm run `nvm install 24`). If Node is missing, ask the user to install it; don't install it yourself without asking.

Pick one of the two options. The commands are for bash; on Windows PowerShell, use the equivalents (e.g. `Remove-Item -Recurse -Force .git, skills`).

**A. Local only (default).**

```bash
git clone --depth 1 https://github.com/MassivDash/single.git <name>
cd <name>
rm -rf .git skills
git init -b main
```

**B. Its own GitHub repo.** Only if the user asks for one. Confirm public or private first (default private):

```bash
gh repo create <name> --template MassivDash/single --private --clone
cd <name>
rm -rf skills
```

Then, in the new project:

1. `nvm use` if nvm is available, then `npm install` (this also installs the git hooks).
2. Set `name` in `package.json` to `<name>` and update `description`; set `<title>` and the `<meta name="description">` in `index.html`.
3. Replace the README's top section (everything above `## Under the hood`) with the deliverable's name, its audience and a one-paragraph summary. Keep the rest.
4. `npm run check`, then commit: `Start <name> from the Single template`.

## 3. Follow AGENTS.md (mandatory)

Read `AGENTS.md` and `README.md` in full before writing code. Its workflow is not optional: TDD, separation of concerns, YAGNI, coverage ≥ 80%, no duplication, and the pre-commit review (rule 6) before every commit. The git hooks will block you if you skip checks. Never use `--no-verify`.

## 4. Building a report with Single

- **Remove the example app first.** Demo code is dead code (YAGNI). Delete, with their tests: `src/lib/counter.ts`, `src/lib/page-stats.ts`, `src/sections/counter.ts`, `src/sections/stats.ts`, `src/sections/links.ts` and `src/data/links.ts`. Replace the Single hero in `index.html` (logo, title, badges, footer) with the report's own header. Keep `src/lib/dom.ts` (the `h()` helper) and `src/sections/ui.ts` (shared card styles), then rewrite `src/app.ts` to compose your sections.
- **Above the fold goes in `index.html`:** title, subtitle, date, key summary. It paints instantly from the critical CSS, with no JS needed.
- **Data:** typed modules in `src/data/*.ts` (e.g. `export const milestones: readonly Milestone[] = [...]`). Numbers live in one place, never repeated in prose.
- **Logic:** pure functions in `src/lib/*.ts` (totals, grouping, status, formatting), test-first.
- **Sections:** one small module per section in `src/sections/*.ts`, each rendering from data with the `h()` helper. `src/app.ts` only composes the sections.
- **Long prose:** keep it in HTML fragments, `src/content/<section>.html`, imported with `import intro from '../content/intro.html?raw'`. Only use trusted, author-written content this way, never user input.
- **Charts and diagrams:** inline SVG generated from the data modules. Add a chart library only if the user needs interactivity that SVG can't give, and it fits the budget.
- **Images:** import them so they're inlined as `data:` URIs. Compress them first.
- **Print:** reports get printed. Use Tailwind `print:` variants (hide navigation, avoid page breaks inside cards).
- **Accessibility:** real headings in order, tables with `<th scope>`, alt text, sufficient contrast.
- **Size budget:** 14 kB gzipped by default (`package.json` → `budget`). If the real content legitimately needs more, ask the user before raising it, and say why in the commit message.

## 5. Verify, review, deliver

1. `npm run verify` passes (types, lint, duplication, coverage, build, single-file gate).
2. Open `dist/index.html` in a browser (or browser tool) and look at it: layout, print preview, narrow screen. Fix what looks wrong, test-first where it's logic.
3. Run the pre-commit review (AGENTS.md rule 6), fix the findings, then commit.
4. Tell the user the full path to `dist/index.html`. That's the file to share.

## Revisions

Each change request goes through the same loop: find the small source file it touches, test first, `npm run verify`, review, commit, rebuild. **Never edit `dist/index.html` by hand**; it is overwritten on every build.

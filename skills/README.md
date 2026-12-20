# Agent skill: `single`

This skill teaches an AI agent to start every new HTML report or deliverable from the Single template and follow its rules, instead of writing one big HTML file by hand. It also covers revisions to an existing Single project.

Claude Code, Antigravity and Codex all use the same [Agent Skills](https://agentskills.io) format, so there is **one** skill, [`single/`](single/): `SKILL.md` plus `scripts/get-node.sh` and `scripts/get-node.ps1`, which give the agent Node 24 on a machine without it (no admin rights, verified download into `~/.single/node`). Only where each tool looks for it differs.

## Install

macOS / Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/install.sh | bash
```

Windows (PowerShell):

```powershell
$f = Join-Path $env:TEMP 'install.ps1'; Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/MassivDash/single/main/skills/install.ps1 -OutFile $f; powershell -NoProfile -ExecutionPolicy Bypass -File $f
```

Or from a clone: `./skills/install.sh` / `skills\install.ps1` (all tools), or add tool names to install only some (`./skills/install.sh claude`). To install by hand, copy the whole `single/` folder (with `scripts/`) to:

| Tool        | Global skill folder                                                                        |
| ----------- | ------------------------------------------------------------------------------------------ |
| Claude Code | `~/.claude/skills/single/`                                                                 |
| Antigravity | `~/.gemini/config/skills/single/` (older versions: `~/.gemini/antigravity/skills/single/`) |
| Codex       | `~/.agents/skills/single/` (older versions: `~/.codex/skills/single/`)                     |

On Windows, use the same folders under `%USERPROFILE%`.

Restart the tool (or open a new session) after installing. Then just ask: _"Make me a one-page HTML report on Q3 delivery for the leadership team."_

## Update

Run the installer again. It overwrites the installed copy.

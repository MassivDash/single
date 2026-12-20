# Agent skill: `single`

This skill teaches an AI agent to start every new HTML report or deliverable from the Single template and follow its rules, instead of writing one big HTML file by hand. It also covers revisions to an existing Single project.

Claude Code, Antigravity and Codex all use the same [Agent Skills](https://agentskills.io) format, so there is **one** skill, [`single/SKILL.md`](single/SKILL.md). Only where each tool looks for it differs.

## Install

```bash
curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/install.sh | bash
```

Or from a clone: `./skills/install.sh` (all tools) or `./skills/install.sh claude` (one tool). To install by hand, copy `single/SKILL.md` to:

| Tool        | Global skill folder                                                                                |
| ----------- | -------------------------------------------------------------------------------------------------- |
| Claude Code | `~/.claude/skills/single/SKILL.md`                                                                 |
| Antigravity | `~/.gemini/config/skills/single/SKILL.md` (older versions: `~/.gemini/antigravity/skills/single/`) |
| Codex       | `~/.agents/skills/single/SKILL.md` (older versions: `~/.codex/skills/single/`)                     |

On Windows, use the same folders under `%USERPROFILE%`.

Restart the tool (or open a new session) after installing. Then just ask: _"Make me a one-page HTML report on Q3 delivery for the leadership team."_

## Update

Run the installer again. It overwrites the installed copy.

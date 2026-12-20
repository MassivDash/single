#!/usr/bin/env bash
# Install the "single" agent skill for Claude Code, Antigravity and/or Codex (macOS / Linux).
#
#   ./skills/install.sh                    # all three
#   ./skills/install.sh claude codex       # only some
#   curl -fsSL https://raw.githubusercontent.com/MassivDash/single/main/skills/install.sh | bash
#
# All three tools read the same Agent Skills format (a folder with SKILL.md); only the folder differs.
# On Windows, use install.ps1.
set -euo pipefail

RAW="https://raw.githubusercontent.com/MassivDash/single/main/skills/single"
FILES=(SKILL.md scripts/get-node.sh scripts/get-node.ps1)

dest_for() {
  case "$1" in
    claude) echo "$HOME/.claude/skills/single" ;;
    antigravity) echo "$HOME/.gemini/config/skills/single" ;;
    codex) echo "$HOME/.agents/skills/single" ;;
    *) echo "Unknown tool: $1 (use claude, antigravity or codex)" >&2; return 1 ;;
  esac
}

# Use the skill next to this script when run from a clone, otherwise download it.
src_dir="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || true)"
if [[ -n "$src_dir" && -f "$src_dir/single/SKILL.md" ]]; then
  skill="$src_dir/single"
else
  skill="$(mktemp -d)"
  trap 'rm -rf "$skill"' EXIT
  for file in "${FILES[@]}"; do
    mkdir -p "$skill/$(dirname "$file")"
    curl -fsSL "$RAW/$file" -o "$skill/$file"
  done
fi

tools=("$@")
[[ ${#tools[@]} -eq 0 ]] && tools=(claude antigravity codex)

for tool in "${tools[@]}"; do
  dest="$(dest_for "$tool")"
  for file in "${FILES[@]}"; do
    mkdir -p "$dest/$(dirname "$file")"
    cp "$skill/$file" "$dest/$file"
  done
  echo "✔ $tool: $dest"
done

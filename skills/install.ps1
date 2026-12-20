# Install the "single" agent skill for Claude Code, Antigravity and/or Codex (Windows).
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File skills\install.ps1                 # all three
#   powershell -NoProfile -ExecutionPolicy Bypass -File skills\install.ps1 claude codex    # only some
#
# Without a clone, download this file first:
#   $f = Join-Path $env:TEMP 'install.ps1'; Invoke-WebRequest -UseBasicParsing https://raw.githubusercontent.com/MassivDash/single/main/skills/install.ps1 -OutFile $f; powershell -NoProfile -ExecutionPolicy Bypass -File $f
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$Raw = 'https://raw.githubusercontent.com/MassivDash/single/main/skills/single'
$Files = @('SKILL.md', 'scripts/get-node.sh', 'scripts/get-node.ps1')
$Folders = @{
  claude      = '.claude\skills\single'
  antigravity = '.gemini\config\skills\single'
  codex       = '.agents\skills\single'
}

$tools = if ($args.Count) { $args } else { @('claude', 'antigravity', 'codex') }
foreach ($tool in $tools) {
  if (-not $Folders.ContainsKey($tool)) { throw "Unknown tool: $tool (use claude, antigravity or codex)" }
}

# Use the skill next to this script when run from a clone, otherwise download it.
$local = if ($PSScriptRoot) { Join-Path $PSScriptRoot 'single' } else { '' }
foreach ($tool in $tools) {
  $dest = Join-Path $env:USERPROFILE $Folders[$tool]
  foreach ($file in $Files) {
    $target = Join-Path $dest $file
    New-Item -ItemType Directory -Force -Path (Split-Path $target) | Out-Null
    $source = if ($local) { Join-Path $local $file } else { '' }
    if ($source -and (Test-Path $source)) { Copy-Item $source $target -Force }
    else { Invoke-WebRequest -UseBasicParsing -Uri "$Raw/$file" -OutFile $target }
  }
  Write-Output "OK: ${tool}: $dest"
}

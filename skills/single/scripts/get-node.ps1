# Make Node 24 available for Single on Windows, without admin rights.
#
#   powershell -NoProfile -File get-node.ps1
#
# If the system Node is already 24 or newer, it is used and nothing is downloaded.
# Otherwise the official Node 24 build is downloaded from nodejs.org, checked against
# nodejs.org's SHA-256 checksums, and unpacked into %USERPROFILE%\.single\node (nothing system-wide).
# The last line printed is always:  NODE_BIN=<folder to put first on PATH>
#
# Behind a company mirror of nodejs.org/dist, set SINGLE_NODE_MIRROR to its URL.
# Works in Windows PowerShell 5.1 and PowerShell 7.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue' # the progress bar makes downloads in PowerShell 5.1 very slow

$Major = 24
$Mirror = if ($env:SINGLE_NODE_MIRROR) { $env:SINGLE_NODE_MIRROR.TrimEnd('/') } else { 'https://nodejs.org/dist' }
$Dest = Join-Path $env:USERPROFILE '.single\node'

function Fail([string]$Message) {
  [Console]::Error.WriteLine("ERROR: $Message")
  exit 1
}

# Parses `node -v` (v24.1.0) instead of running JavaScript: PowerShell 5.1 strips the inner quotes from
# arguments passed to native programs, so `-p 'split(".")'` reached Node as `split(.)` and always failed.
function MajorOf([string]$NodeExe) {
  try { [int]((& $NodeExe -v) -replace '^v(\d+)\..*$', '$1') } catch { 0 }
}

# PowerShell 5.1 may default to TLS 1.0, which nodejs.org refuses.
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$systemNode = Get-Command node -ErrorAction SilentlyContinue
if ($systemNode -and (MajorOf $systemNode.Source) -ge $Major) {
  Write-Output "OK: System Node $(& $systemNode.Source -v) is new enough."
  Write-Output "NODE_BIN=$(Split-Path $systemNode.Source)"
  exit 0
}
$portableNode = Join-Path $Dest 'node.exe'
if ((Test-Path $portableNode) -and (MajorOf $portableNode) -ge $Major) {
  Write-Output "OK: Portable Node $(& $portableNode -v) is already installed."
  Write-Output "NODE_BIN=$Dest"
  exit 0
}

# PROCESSOR_ARCHITEW6432 is set when 32-bit PowerShell runs on 64-bit Windows.
$cpu = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$arch = switch ($cpu) {
  'AMD64' { 'x64' }
  'ARM64' { 'arm64' }
  default { Fail "Unsupported processor $cpu. Install Node $Major from https://nodejs.org instead." }
}

$tmp = Join-Path ([IO.Path]::GetTempPath()) ("single-node-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
  # The checksum list of the newest 24.x release also tells us its exact file name.
  $sumsUrl = "$Mirror/latest-v$Major.x/SHASUMS256.txt"
  try { $sums = (Invoke-WebRequest -UseBasicParsing -Uri $sumsUrl).Content }
  catch { Fail "Could not download $sumsUrl. Behind a company proxy, set HTTPS_PROXY (or SINGLE_NODE_MIRROR) and retry." }
  if ($sums -is [byte[]]) { $sums = [Text.Encoding]::UTF8.GetString($sums) }

  $pattern = "^([0-9a-f]{64})\s+(node-v$Major\.[0-9.]+-win-$arch\.zip)$"
  $match = $sums -split "`n" | ForEach-Object { $_.Trim() } | Where-Object { $_ -match $pattern } | Select-Object -First 1
  if (-not $match) { Fail "No Node $Major build for win-$arch in $sumsUrl." }
  $null = $match -match $pattern
  $expected = $Matches[1]
  $file = $Matches[2]
  $version = ($file -split '-')[1]

  Write-Output "Downloading Node $version (win-$arch)..."
  $zip = Join-Path $tmp $file
  try { Invoke-WebRequest -UseBasicParsing -Uri "$Mirror/$version/$file" -OutFile $zip }
  catch { Fail "Could not download $Mirror/$version/$file." }
  $actual = (Get-FileHash -Algorithm SHA256 -Path $zip).Hash.ToLowerInvariant()
  if ($actual -ne $expected) { Fail "Checksum mismatch for ${file}: the download is corrupt or was tampered with. Nothing was installed." }

  $unpacked = Join-Path $tmp 'unpacked'
  Expand-Archive -Path $zip -DestinationPath $unpacked
  New-Item -ItemType Directory -Force -Path (Split-Path $Dest) | Out-Null
  if (Test-Path $Dest) { Remove-Item -Recurse -Force $Dest }
  Move-Item (Join-Path $unpacked ($file -replace '\.zip$', '')) $Dest
} finally {
  Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue
}

Write-Output "OK: Installed Node $(& $portableNode -v) in $Dest (only for this user)."
Write-Output "NODE_BIN=$Dest"

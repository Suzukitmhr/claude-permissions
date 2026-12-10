# Codex CLI settings installer
# Gets source from GitHub and installs to ~/.codex/

$ErrorActionPreference = "Stop"

$repoUrl = "https://github.com/Suzukitmhr/claude-permissions.git"
$tempDir = Join-Path $env:TEMP "codex-cli-config-install"

# clone or re-clone (pull fails if the temp dir is stale/broken)
if (Test-Path (Join-Path $tempDir ".git")) {
    Write-Host "[Update] Pulling repo: $tempDir"
    git -C $tempDir pull
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[Retry] Pull failed, re-cloning..."
        Remove-Item $tempDir -Recurse -Force
        git clone $repoUrl $tempDir
        if ($LASTEXITCODE -ne 0) { Write-Error "git clone failed"; exit 1 }
    }
} else {
    if (Test-Path $tempDir) { Remove-Item $tempDir -Recurse -Force }
    Write-Host "[Download] Cloning repo: $repoUrl"
    git clone $repoUrl $tempDir
    if ($LASTEXITCODE -ne 0) { Write-Error "git clone failed"; exit 1 }
}

$localInstall = Join-Path $tempDir "codex\copy_local.ps1"
if (-not (Test-Path $localInstall)) {
    Write-Error "copy_local.ps1 not found: $localInstall"
    exit 1
}

powershell -ExecutionPolicy Bypass -File $localInstall

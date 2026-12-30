param(
    [switch]$Window
)

$ErrorActionPreference = 'Stop'
$exe = Join-Path $PSScriptRoot 'release\EarthLiveWallpaper.exe'
if (-not (Test-Path $exe)) {
    Write-Output "Executable not found. Building frontend and host..."
    npm run build
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    & (Join-Path $PSScriptRoot 'host\build-host.ps1')
}

if ($Window) {
    Start-Process -FilePath $exe -ArgumentList '--window'
} else {
    Start-Process -FilePath $exe
}

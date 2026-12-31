$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $projectRoot 'release'
$nugetDir = Join-Path $PSScriptRoot 'packages'
$wv2Ver = '1.0.2903.40'
$wv2Nupkg = Join-Path $nugetDir "Microsoft.Web.WebView2.$wv2Ver.nupkg"
$wv2Extract = Join-Path $nugetDir "webview2-$wv2Ver"

New-Item -ItemType Directory -Force -Path $outDir | Out-Null
New-Item -ItemType Directory -Force -Path $nugetDir | Out-Null

# 1. Download Microsoft.Web.WebView2 NuGet package if not already cached
if (-not (Test-Path (Join-Path $wv2Extract 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'))) {
    if (-not (Test-Path $wv2Nupkg)) {
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $url = "https://www.nuget.org/api/v2/package/Microsoft.Web.WebView2/$wv2Ver"
        Write-Output "Downloading Microsoft.Web.WebView2 $wv2Ver ..."
        Invoke-WebRequest -Uri $url -OutFile $wv2Nupkg -UseBasicParsing
    }
    if (Test-Path $wv2Extract) { Remove-Item -Recurse -Force $wv2Extract }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($wv2Nupkg, $wv2Extract)
    Write-Output "Extracted WebView2 SDK."
}

$wv2CoreDll = Join-Path $wv2Extract 'lib\net462\Microsoft.Web.WebView2.Core.dll'
$wv2WinFormsDll = Join-Path $wv2Extract 'lib\net462\Microsoft.Web.WebView2.WinForms.dll'
$wv2LoaderDll = Join-Path $wv2Extract 'runtimes\win-x64\native\WebView2Loader.dll'

# 2. Stop running instance if present, then copy WebView2 DLLs and frontend dist/ into release/
Get-Process -Name 'EarthLiveWallpaper' -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 400

if (-not (Test-Path (Join-Path $outDir 'Microsoft.Web.WebView2.Core.dll'))) { Copy-Item -Force $wv2CoreDll $outDir }
if (-not (Test-Path (Join-Path $outDir 'Microsoft.Web.WebView2.WinForms.dll'))) { Copy-Item -Force $wv2WinFormsDll $outDir }
if (-not (Test-Path (Join-Path $outDir 'WebView2Loader.dll'))) { Copy-Item -Force $wv2LoaderDll $outDir }

$distSrc = Join-Path $projectRoot 'dist'
$distDst = Join-Path $outDir 'dist'
if (-not (Test-Path (Join-Path $distSrc 'index.html'))) {
    throw "Frontend dist/ not found. Run 'npm run build' first."
}
if (Test-Path $distDst) { Remove-Item -Recurse -Force $distDst }
Copy-Item -Recurse -Force $distSrc $distDst

# 3. Compile native C# Windows executable using built-in .NET Framework 4 csc.exe
$csc = 'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (-not (Test-Path $csc)) {
    throw "C# compiler not found at $csc"
}

$exeOut = Join-Path $outDir 'EarthLiveWallpaper.exe'
$srcFile = Join-Path $PSScriptRoot 'EarthWallpaperHost.cs'
$i18nFile = Join-Path $PSScriptRoot 'I18n.cs'

Write-Output "Compiling EarthLiveWallpaper.exe ..."
& $csc `
    /nologo `
    /target:winexe `
    /platform:x64 `
    /optimize+ `
    /utf8output `
    /codepage:65001 `
    /out:$exeOut `
    /r:System.dll `
    /r:System.Drawing.dll `
    /r:System.Windows.Forms.dll `
    /r:System.Web.Extensions.dll `
    /r:$wv2CoreDll `
    /r:$wv2WinFormsDll `
    $srcFile `
    $i18nFile

if ($LASTEXITCODE -ne 0) {
    throw "Compilation failed with exit code $LASTEXITCODE"
}

Write-Output "Build succeeded: $exeOut"

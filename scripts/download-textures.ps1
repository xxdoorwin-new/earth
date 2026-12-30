$ErrorActionPreference = 'Stop'
$texDir = Join-Path $PSScriptRoot '..\public\textures'
New-Item -ItemType Directory -Force -Path $texDir | Out-Null

$files = @(
  @{ Name = 'earth_day.jpg'; Urls = @(
      'https://cdn.jsdelivr.net/npm/three-globe@2.35.1/example/img/earth-blue-marble.jpg',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_atmos_2048.jpg'
  )},
  @{ Name = 'earth_night.jpg'; Urls = @(
      'https://cdn.jsdelivr.net/npm/three-globe@2.35.1/example/img/earth-night.jpg',
      'https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png'
  )},
  @{ Name = 'earth_topology.png'; Urls = @(
      'https://cdn.jsdelivr.net/npm/three-globe@2.35.1/example/img/earth-topology.png',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_normal_2048.jpg'
  )},
  @{ Name = 'earth_water.png'; Urls = @(
      'https://cdn.jsdelivr.net/npm/three-globe@2.35.1/example/img/earth-water.png',
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/earth_specular_2048.jpg'
  )},
  @{ Name = 'moon_albedo.jpg'; Urls = @(
      'https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/textures/planets/moon_1024.jpg',
      'https://cdn.jsdelivr.net/gh/mrdoob/three.js@dev/examples/textures/planets/moon_1024.jpg'
  )}
)

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

foreach ($f in $files) {
  $outPath = Join-Path $texDir $f.Name
  if ((Test-Path $outPath) -and ((Get-Item $outPath).Length -gt 10000)) {
    Write-Output "Already exists: $($f.Name)"
    continue
  }
  $ok = $false
  foreach ($url in $f.Urls) {
    try {
      Write-Output "Downloading $($f.Name) from $url ..."
      Invoke-WebRequest -Uri $url -OutFile $outPath -TimeoutSec 25 -UseBasicParsing
      if ((Get-Item $outPath).Length -gt 10000) {
        Write-Output "Saved $($f.Name) ($((Get-Item $outPath).Length) bytes)"
        $ok = $true
        break
      }
    } catch {
      Write-Output "Failed from $url : $($_.Exception.Message)"
    }
  }
  if (-not $ok) {
    throw "Failed to download $($f.Name)"
  }
}
Write-Output "All textures downloaded successfully."

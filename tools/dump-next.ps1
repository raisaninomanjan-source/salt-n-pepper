# dump-next.ps1 - dump the rendered DOM of the 4 Next.js routes with headless Edge
# usage: powershell -File tools\dump-next.ps1
$ErrorActionPreference = "SilentlyContinue"
$EDGE = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$base = "C:\Users\Noman\Documents\Default Project\salt-npepper-next"
$outDir = Join-Path $base "tools\next-dump"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$routes = @{
  "index"        = "http://localhost:3000/";
  "about"        = "http://localhost:3000/about";
  "publication"  = "http://localhost:3000/publication";
  "getfranchises"= "http://localhost:3000/getfranchises";
}

foreach ($name in $routes.Keys) {
  $url = $routes[$name]
  $outFile = Join-Path $outDir "$name.html"
  $profile = Join-Path $env:TEMP "edge-dump-$name"
  $ok = $false
  for ($try = 1; $try -le 4 -and -not $ok; $try++) {
    if (Test-Path $profile) { Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue }
    $tmp = Join-Path $env:TEMP "edge-out-$name.txt"
    if (Test-Path $tmp) { Remove-Item $tmp -Force }
    Start-Process $EDGE -ArgumentList @(
      "--headless", "--disable-gpu", "--no-first-run",
      "--dump-dom", "--virtual-time-budget=8000",
      "--user-data-dir=$profile", $url
    ) -RedirectStandardOutput $tmp -NoNewWindow -Wait | Out-Null
    if ((Test-Path $tmp) -and ((Get-Item $tmp).Length -gt 1000)) {
      Copy-Item $tmp $outFile -Force
      $ok = $true
    }
    Start-Sleep -Milliseconds 800
  }
  $size = if (Test-Path $outFile) { (Get-Item $outFile).Length } else { 0 }
  Write-Output ("{0,-16} {1,8} bytes  {2}" -f $name, $size, $(if ($ok) { "OK" } else { "FAILED" }))
}

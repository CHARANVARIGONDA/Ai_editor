$garnet = 'D:\ReelForgeRuntime\Garnet\net9.0\GarnetServer.exe'
$workDir = 'D:\ReelForgeRuntime\Garnet\net9.0'

if (-not (Test-Path $garnet)) {
  throw "GarnetServer.exe not found at $garnet"
}

$existing = Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Port 6379 is already in use."
  exit 0
}

Start-Process `
  -FilePath $garnet `
  -ArgumentList @('--port', '6379', '--bind', '127.0.0.1', '--memory', '128m', '--index', '16m', '--obj-log-memory', '16m') `
  -WorkingDirectory $workDir `
  -WindowStyle Hidden

Start-Sleep -Seconds 2
Write-Host "Garnet started on redis://localhost:6379"

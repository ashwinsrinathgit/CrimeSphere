$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectRoot

$env:VITE_CRIMESPHERE_API_URL = "http://127.0.0.1:8010"

if (-not (Test-Path ".\node_modules")) {
  Write-Host "Installing frontend dependencies..."
  npm.cmd install
}

Write-Host "Starting CrimeSphere frontend at http://127.0.0.1:5176"
npm.cmd run dev -- --host 127.0.0.1 --port 5176

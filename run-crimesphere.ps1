$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting CrimeSphere AI from $projectRoot"

Start-Process powershell.exe -ArgumentList @(
  "-NoExit",
  "-ExecutionPolicy", "Bypass",
  "-File", "`"$projectRoot\start-backend.ps1`""
)

Start-Sleep -Seconds 5

Start-Process powershell.exe -ArgumentList @(
  "-NoExit",
  "-ExecutionPolicy", "Bypass",
  "-File", "`"$projectRoot\start-frontend.ps1`""
)

Start-Sleep -Seconds 10
Start-Process "http://127.0.0.1:5176/dashboard"

Write-Host "CrimeSphere AI opened at http://127.0.0.1:5176/dashboard"

$backendRoot = Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Path) "backend"
Set-Location $backendRoot

if (-not (Test-Path ".\.venv\Scripts\python.exe")) {
  Write-Host "Creating backend virtual environment..."
  py -3 -m venv .venv
  .\.venv\Scripts\python.exe -m pip install --upgrade pip
  .\.venv\Scripts\python.exe -m pip install -r requirements.txt
}

Write-Host "Starting CrimeSphere backend at http://127.0.0.1:8010"
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8010

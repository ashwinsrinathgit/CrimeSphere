@echo off
cd /d "%~dp0"
set "VITE_CRIMESPHERE_API_URL=http://127.0.0.1:8010"

if not exist "node_modules" (
  echo Installing frontend dependencies...
  npm.cmd install
)

echo Starting CrimeSphere frontend at http://127.0.0.1:5176
npm.cmd run dev -- --host 127.0.0.1 --port 5176

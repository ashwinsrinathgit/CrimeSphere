@echo off
cd /d "%~dp0"

echo Starting CrimeSphere AI...
start "CrimeSphere API" "%~dp0start-backend.bat"
timeout /t 5 /nobreak >nul

start "CrimeSphere Frontend" "%~dp0start-frontend.bat"
timeout /t 10 /nobreak >nul

start "" "http://127.0.0.1:5176/dashboard"
echo Opened CrimeSphere AI at http://127.0.0.1:5176/dashboard

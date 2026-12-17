@echo off
setlocal
cd /d "%~dp0"
if not exist "index.html" (
  echo Please extract the entire ZIP before running this file.
  pause
  exit /b 1
)
where powershell.exe >nul 2>nul
if errorlevel 1 goto direct
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0tools\preview.ps1"
if not errorlevel 1 exit /b 0
:direct
echo Local server unavailable. Opening the offline gallery instead.
start "" "%~dp0index.html"
exit /b 0

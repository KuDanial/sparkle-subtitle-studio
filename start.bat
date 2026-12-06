@echo off
setlocal
cd /d "%~dp0"
title Sparkle Subtitle Studio

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Opening the download page - install the LTS version, then run start.bat again.
  start "" https://nodejs.org/
  pause
  exit /b 1
)

rem pick Edge, then Chrome (Brave blocks the speech service), else the default browser
set "BROWSER="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER set "BROWSER=explorer.exe"

rem already running? just open the dashboard
powershell -NoProfile -Command "try{(New-Object Net.Sockets.TcpClient).Connect('127.0.0.1',3000);exit 0}catch{exit 1}" >nul 2>nul
if not errorlevel 1 (
  echo Server is already running - opening the dashboard.
  start "" "%BROWSER%" "http://localhost:3000/"
  exit /b 0
)

rem open the dashboard a moment after the server starts
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 2; Start-Process -FilePath '%BROWSER%' -ArgumentList 'http://localhost:3000/'"

echo Starting Sparkle Subtitle Studio ... close this window to stop it.
echo.
node server.js
echo.
echo Server stopped.
pause

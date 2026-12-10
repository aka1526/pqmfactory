@echo off
setlocal
cd /d "%~dp0"

rem Port the app listens on. Open http://<server IP>:%PORT% from other machines.
set PORT=5000

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install Node.js 24 LTS first.
  pause
  exit /b 1
)

if not exist ".env" echo [WARN] .env not found - the ERP connection will not work.

if not exist "node_modules" (
  echo Installing packages...
  call npm ci
  if errorlevel 1 goto fail
)

if not exist ".next\BUILD_ID" (
  echo Building...
  call npm run build
  if errorlevel 1 goto fail
)

title pqmfactory - port %PORT%
echo.
echo Starting pqmfactory on http://localhost:%PORT%
echo Close this window or press Ctrl+C to stop.
echo.
call npm start -- -p %PORT%
pause
exit /b 0

:fail
echo.
echo [ERROR] Setup failed. See the messages above.
pause
exit /b 1

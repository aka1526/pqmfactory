@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js not found. Install Node.js 24 LTS first.
  goto fail
)

where pm2 >nul 2>nul
if errorlevel 1 (
  echo [ERROR] pm2 not found. Install it once with:  npm install -g pm2
  goto fail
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

rem Start the app, or restart it if pm2 already runs it, then remember it for pm2 resurrect.
call pm2 startOrRestart ecosystem.config.js
if errorlevel 1 goto fail
call pm2 save

echo.
echo pqmfactory runs in the background on http://localhost:5000
echo   status : pm2 status
echo   logs   : pm2 logs pqmfactory
echo   stop   : pm2 stop pqmfactory
pause
exit /b 0

:fail
echo.
echo [ERROR] See the messages above.
pause
exit /b 1

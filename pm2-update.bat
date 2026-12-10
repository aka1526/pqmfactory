@echo off
setlocal
cd /d "%~dp0"

rem Back up the layout database before pulling, in case the pull replaces it.
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set TS=%%i
if exist "data\factory.db" (
  if not exist "data\backup" mkdir "data\backup"
  copy /y "data\factory.db" "data\backup\factory-%TS%.db" >nul
  echo Layout backed up to data\backup\factory-%TS%.db
)

rem Windows locks files of a running app, so stop it before installing and building.
echo Stopping pqmfactory...
call pm2 stop pqmfactory >nul 2>nul

echo Pulling latest code...
git pull
if errorlevel 1 (
  echo.
  echo [ERROR] git pull failed. If it mentions data/factory.db, the layout on this
  echo server was changed. Your copy is safe in data\backup. Ask before overwriting.
  goto restart
)

echo Installing packages...
call npm ci
if errorlevel 1 goto restart

echo Building...
call npm run build
if errorlevel 1 goto restart

call pm2 startOrRestart ecosystem.config.js
call pm2 save
echo.
echo Update done. pqmfactory is running again.
pause
exit /b 0

:restart
echo.
echo [ERROR] Update failed - trying to start the app again.
call pm2 startOrRestart ecosystem.config.js
pause
exit /b 1

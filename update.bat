@echo off
setlocal
cd /d "%~dp0"

echo Close the running pqmfactory window first, then continue.
pause

rem Back up the layout database before pulling, in case the pull replaces it.
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set TS=%%i
if exist "data\factory.db" (
  if not exist "data\backup" mkdir "data\backup"
  copy /y "data\factory.db" "data\backup\factory-%TS%.db" >nul
  echo Layout backed up to data\backup\factory-%TS%.db
)

echo Pulling latest code...
git pull
if errorlevel 1 (
  echo.
  echo [ERROR] git pull failed. If it mentions data/factory.db, the layout on this
  echo server was changed. Your copy is safe in data\backup. Ask before overwriting.
  goto fail
)

echo Installing packages...
call npm ci
if errorlevel 1 goto fail

echo Building...
call npm run build
if errorlevel 1 goto fail

echo.
echo Update done. Starting the app in a new window...
start "" "%~dp0start.bat"
exit /b 0

:fail
pause
exit /b 1

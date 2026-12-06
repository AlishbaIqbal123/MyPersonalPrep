@echo off
title NSCT Studio - Offline Launcher
cd /d "%~dp0"

echo Checking if NSCT Studio is already running on http://localhost:3000 ...
powershell -NoProfile -Command "try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } else { exit 1 } } catch { exit 1 }"
if %errorlevel%==0 (
  echo Server is already running! Opening http://localhost:3000 ...
  start "" "http://localhost:3000"
  exit /b 0
)

if not exist ".next\BUILD_ID" (
  echo First-time setup: building offline production bundle...
  call npm run build
)

echo Starting NSCT Studio offline production server on http://localhost:3000 ...
start "NSCT Studio Server" /min node "node_modules\next\dist\bin\next" start -p 3000

powershell -NoProfile -Command "for ($i=0; $i -lt 30; $i++) { try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/' -UseBasicParsing -TimeoutSec 1; if ($r.StatusCode -eq 200) { break } } catch {}; Start-Sleep -Milliseconds 300 }"
start "" "http://localhost:3000"

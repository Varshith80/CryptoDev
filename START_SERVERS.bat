@echo off
echo ========================================
echo  Starting Anti-Counterfeit System
echo ========================================
echo.
echo This will start:
echo   - Manufacturer Portal: http://localhost:3000
echo   - Consumer PWA: http://localhost:3001
echo.
echo Opening two windows...
echo.

REM Start Manufacturer Portal in new window
start "Manufacturer Portal - Port 3000" cmd /k "cd /d %~dp0apps\manufacturer-portal && echo Starting Manufacturer Portal on http://localhost:3000... && npm run dev"

REM Wait 3 seconds for first server to start
timeout /t 3 >nul

REM Start Consumer PWA in new window
start "Consumer PWA - Port 3001" cmd /k "cd /d %~dp0apps\consumer-pwa && echo Starting Consumer PWA on http://localhost:3001... && npm run dev"

REM Wait 5 seconds for servers to start
echo.
echo Waiting for servers to start...
timeout /t 5 >nul

REM Open browsers
echo.
echo Opening browsers...
start http://localhost:3000
timeout /t 2 >nul
start http://localhost:3001

echo.
echo ========================================
echo  Servers Started!
echo ========================================
echo.
echo Manufacturer Portal: http://localhost:3000
echo Consumer PWA: http://localhost:3001
echo.
echo The two command windows will stay open.
echo Press Ctrl+C in each window to stop the servers.
echo.
echo Close this window when done.
pause


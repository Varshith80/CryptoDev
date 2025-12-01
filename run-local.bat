@echo off
echo ========================================
echo  Anti-Counterfeit FMCG - Local Setup
echo ========================================
echo.

REM Check Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)

echo [OK] Node.js found
echo.

REM Navigate to project root
cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Step 1: Install dependencies
echo ========================================
echo  Step 1: Installing Dependencies
echo ========================================
echo.

echo Installing root dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install root dependencies
    pause
    exit /b 1
)
echo [OK] Root dependencies installed
echo.

echo Installing manufacturer portal dependencies...
cd apps\manufacturer-portal
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install manufacturer portal dependencies
    cd ..\..
    pause
    exit /b 1
)
cd ..\..
echo [OK] Manufacturer portal dependencies installed
echo.

echo Installing consumer PWA dependencies...
cd apps\consumer-pwa
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install consumer PWA dependencies
    cd ..\..
    pause
    exit /b 1
)
cd ..\..
echo [OK] Consumer PWA dependencies installed
echo.

echo Installing contract dependencies...
cd contracts
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install contract dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Contract dependencies installed
echo.

REM Step 2: Check environment files
echo ========================================
echo  Step 2: Checking Environment Files
echo ========================================
echo.

if not exist "apps\manufacturer-portal\.env.local" (
    echo [WARNING] apps\manufacturer-portal\.env.local not found
    echo Please create it with your Supabase, IPFS, and blockchain credentials
    echo See START_LOCALLY.md for details
    echo.
) else (
    echo [OK] Manufacturer portal .env.local exists
)

if not exist "apps\consumer-pwa\.env.local" (
    echo [WARNING] apps\consumer-pwa\.env.local not found
    echo Creating template...
    (
        echo NEXT_PUBLIC_MANUFACTURER_APP_URL=http://localhost:3000
    ) > apps\consumer-pwa\.env.local
    echo [OK] Template created
) else (
    echo [OK] Consumer PWA .env.local exists
)

echo.
echo ========================================
echo  Setup Complete!
echo ========================================
echo.
echo Next steps:
echo.
echo 1. Set up Supabase:
echo    - Create project at https://supabase.com
echo    - Run database\schema.sql in SQL Editor
echo    - Copy API keys to apps\manufacturer-portal\.env.local
echo.
echo 2. Set up IPFS (Pinata or Web3.Storage):
echo    - Get API keys
echo    - Add to apps\manufacturer-portal\.env.local
echo.
echo 3. Deploy smart contracts (optional for testing):
echo    cd contracts
echo    npm run compile
echo    npm run deploy:amoy
echo.
echo 4. Start Manufacturer Portal (Terminal 1):
echo    cd apps\manufacturer-portal
echo    npm run dev
echo.
echo 5. Start Consumer PWA (Terminal 2):
echo    cd apps\consumer-pwa
echo    npm run dev
echo.
echo ========================================
echo.
echo Would you like to start the apps now? (y/n)
set /p start="> "

if /i "%start%"=="y" (
    echo.
    echo Starting applications...
    echo.
    echo [INFO] Opening two new windows...
    echo [INFO] Terminal 1: Manufacturer Portal (http://localhost:3000)
    echo [INFO] Terminal 2: Consumer PWA (http://localhost:3001)
    echo.
    
    start "Manufacturer Portal" cmd /k "cd /d %CD%\apps\manufacturer-portal && npm run dev"
    timeout /t 3 >nul
    start "Consumer PWA" cmd /k "cd /d %CD%\apps\consumer-pwa && npm run dev"
    
    echo.
    echo [OK] Applications starting...
    echo.
    echo Manufacturer Portal: http://localhost:3000
    echo Consumer PWA: http://localhost:3001
    echo.
    echo Press any key to close this window (apps will keep running)
    pause >nul
) else (
    echo.
    echo Setup complete. Run the apps manually when ready!
    pause
)


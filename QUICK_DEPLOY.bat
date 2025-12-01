@echo off
REM Quick Deployment Helper for Windows
REM Anti-Counterfeit FMCG System

echo.
echo ========================================
echo  Anti-Counterfeit FMCG Deployment Helper
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not found. Please install Node.js 18+
    pause
    exit /b 1
)

echo [OK] Node.js found
echo.

REM Check if npm is installed
where npm >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] npm not found. Please install npm
    pause
    exit /b 1
)

echo [OK] npm found
echo.

echo Checking environment files...
echo.

REM Check for .env files
if not exist "apps\manufacturer-portal\.env.local" (
    echo [INFO] Creating manufacturer-portal\.env.local template...
    (
        echo # Copy this file and fill in your values
        echo # Database
        echo NEXT_PUBLIC_SUPABASE_URL=
        echo NEXT_PUBLIC_SUPABASE_ANON_KEY=
        echo SUPABASE_SERVICE_ROLE_KEY=
        echo.
        echo # IPFS
        echo PINATA_API_KEY=
        echo PINATA_SECRET_KEY=
        echo # OR
        echo WEB3_STORAGE_TOKEN=
        echo.
        echo # Blockchain
        echo POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
        echo PRIVATE_KEY=
        echo CONTRACT_ADDRESSES=
        echo.
        echo # App URLs
        echo NEXT_PUBLIC_CONSUMER_APP_URL=
        echo NEXT_PUBLIC_MANUFACTURER_APP_URL=
    ) > apps\manufacturer-portal\.env.local
    echo [OK] Template created
) else (
    echo [OK] manufacturer-portal\.env.local exists
)

if not exist "apps\consumer-pwa\.env.local" (
    echo [INFO] Creating consumer-pwa\.env.local template...
    (
        echo # Copy this file and fill in your values
        echo NEXT_PUBLIC_MANUFACTURER_APP_URL=
    ) > apps\consumer-pwa\.env.local
    echo [OK] Template created
) else (
    echo [OK] consumer-pwa\.env.local exists
)

if not exist "contracts\.env" (
    echo [INFO] Creating contracts\.env template...
    (
        echo POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
        echo PRIVATE_KEY=
    ) > contracts\.env
    echo [OK] Template created
) else (
    echo [OK] contracts\.env exists
)

echo.
echo ========================================
echo  Deployment Checklist
echo ========================================
echo.
echo Before deploying, ensure you have:
echo   [ ] Supabase project created
echo   [ ] Database schema deployed
echo   [ ] Supabase API keys copied
echo   [ ] Pinata or Web3.Storage account
echo   [ ] Polygon wallet with testnet MATIC
echo   [ ] GitHub repository created
echo   [ ] Vercel account created
echo.
echo ========================================
echo.
echo What would you like to do?
echo.
echo 1. Install dependencies
echo 2. Deploy smart contracts
echo 3. Test manufacturer portal locally
echo 4. Test consumer PWA locally
echo 5. Build both applications
echo 6. Open deployment guide
echo 7. Exit
echo.
set /p choice="Enter choice (1-7): "

if "%choice%"=="1" goto install
if "%choice%"=="2" goto deploy
if "%choice%"=="3" goto test_manufacturer
if "%choice%"=="4" goto test_consumer
if "%choice%"=="5" goto build
if "%choice%"=="6" goto guide
if "%choice%"=="7" goto end

:install
echo.
echo [INFO] Installing dependencies...
call npm install
cd contracts
call npm install
cd ..
echo.
echo [OK] Dependencies installed
pause
goto end

:deploy
echo.
echo [INFO] Deploying smart contracts...
cd contracts
if not exist ".env" (
    echo [ERROR] contracts\.env not configured
    echo Please add your POLYGON_RPC_URL and PRIVATE_KEY
    cd ..
    pause
    goto end
)
call npm run compile
call npm run deploy:amoy
cd ..
echo.
echo [OK] Contracts deployed!
echo [WARNING] IMPORTANT: Save the contract addresses from the output above
pause
goto end

:test_manufacturer
echo.
echo [INFO] Starting manufacturer portal...
echo [INFO] Press Ctrl+C to stop
cd apps\manufacturer-portal
call npm run dev
cd ..\..
goto end

:test_consumer
echo.
echo [INFO] Starting consumer PWA...
echo [INFO] Press Ctrl+C to stop
cd apps\consumer-pwa
call npm run dev
cd ..\..
goto end

:build
echo.
echo [INFO] Building applications...
cd apps\manufacturer-portal
call npm run build
cd ..\consumer-pwa
call npm run build
cd ..\..
echo.
echo [OK] Builds completed successfully!
pause
goto end

:guide
echo.
echo Opening deployment guide...
if exist "docs\MAKE_IT_LIVE.md" (
    start notepad docs\MAKE_IT_LIVE.md
) else (
    echo [ERROR] Deployment guide not found
)
pause
goto end

:end
echo.
echo Goodbye!
pause
exit /b 0


@echo off
chcp 65001 >nul
title FFM PRO AI - Windows Setup and Launcher
color 0B
echo ===================================================================
echo   🚀 FFM PRO AI v3.5 FLASH - WINDOWS LAUNCHER 🚀
echo   Created under the vision of Yash Sir (Yash)
echo ===================================================================
echo.

:: Step 1: Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [❌ ERROR] Windows system me Node.js installed nahi hai!
    echo FFM PRO AI ko local computer me chalane ke liye Node.js v18+ zaroori hai.
    echo.
    echo 👉 Please download and install Node.js first:
    echo    https://nodejs.org/ ^(LTS version select karein^)
    echo.
    echo Enter key press karein Node.js website kholne ke liye aur setup close karein...
    pause >nul
    start https://nodejs.org/
    exit
)

echo [✓] Node.js is installed on your Windows!
echo.

:: Step 2: Create a local environment file if it doesn't exist
if not exist .env (
    echo [⚙️ SETUP] Initializing .env configuration file...
    echo # FFM PRO AI Local Config > .env
    echo GEMINI_API_KEY= >> .env
    echo PORT=3000 >> .env
    echo.
)

:: Step 3: Install dependencies if node_modules folder is missing
if not exist node_modules (
    echo [📦 DEPENDENCY] "node_modules" directory missing. Installing packages...
    echo Isme thoda time lag sakta hai, please sabr rakhein...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo [❌ FAIL] Package installation fail ho gayi!
        echo Please make sure you are connected to the internet and run 'npm install' manually.
        pause
        exit
    )
    echo [✓] Sabhi packages successfully install ho gaye hain!
    echo.
)

:: Step 4: Open modern browser on application URL
echo [🚀 LAUNCHING] System starting local server at http://localhost:3000...
echo.
timeout /t 3 >nul
start http://localhost:3000

:: Step 5: Start server
call npm run dev

pause

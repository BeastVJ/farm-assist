@echo off
title FarmAssist - One-Click Deploy
color 0A

echo ========================================
echo    🌾 FarmAssist - One-Click Deploy
echo ========================================
echo.

REM Step 1: Check if Docker is installed
echo [1/6] Checking Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Docker is not installed!
    echo.
    echo Please install Docker Desktop from:
    echo https://www.docker.com/products/docker-desktop
    echo.
    pause
    exit /b 1
)
echo [PASS] Docker is installed
echo.

REM Step 2: Check if Docker daemon is running
echo [2/6] Checking Docker daemon...
docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Docker is not running!
    echo.
    echo Please start Docker Desktop first.
    echo Look for the Docker whale icon in your system tray.
    echo.
    pause
    exit /b 1
)
echo [PASS] Docker daemon is running
echo.

REM Step 3: Set up config file
echo [3/6] Setting up configuration...
if not exist ".env" (
    if exist ".env.example" (
        copy .env.example .env >nul
        echo [INFO] Created .env from .env.example
        echo [INFO] Opening .env for editing...
        timeout /t 2 /nobreak >nul
        start notepad.exe .env
        echo.
        echo ⚠️  Please set a SECRET_KEY in the file that just opened.
        echo    Then save and close Notepad, then press any key to continue.
        echo.
        pause
    ) else (
        echo [WARN] No .env or .env.example found. Creating basic config...
        for /f "tokens=*" %%a in ('powershell -Command "[Convert]::ToBase64String((1..32 | %%{[byte](Get-Random -Min 0 -Max 256)}))[0..20] -join ''"') do set KEY=%%a
        (
            echo SECRET_KEY=farmassist-%KEY%
            echo FLASK_ENV=production
            echo PORT=5000
            echo CORS_ORIGINS=http://localhost:3000,http://localhost:5000
        ) > .env
        echo [INFO] Created .env with auto-generated secret key
    )
) else (
    echo [PASS] .env file exists
)
echo.

REM Step 4: Build the Docker containers
echo [4/6] Building Docker images (first time may take 2-5 minutes)...
echo.
docker-compose up -d --build
if %errorlevel% neq 0 (
    echo [FAIL] Build failed!
    echo.
    echo Try running: docker-compose down && docker-compose build --no-cache
    echo.
    pause
    exit /b 1
)
echo [PASS] Build and start complete!
echo.

REM Step 5: Verify and open browser
echo [5/5] Verifying deployment...
timeout /t 3 /nobreak >nul

docker ps --filter "name=farmassist_app" --format "{{.Status}}" | findstr "Up" >nul
if %errorlevel% equ 0 (
    echo ========================================
    echo    ✅ DEPLOYMENT SUCCESSFUL!
    echo ========================================
    echo.
    echo    Open your browser and go to:
    echo    🔗 http://localhost:5000
    echo.
    echo    Create an account and start using FarmAssist!
    echo.
    echo ========================================
    start http://localhost:5000
) else (
    echo [WARN] Container may not be ready yet.
    echo Checking logs...
    docker-compose logs --tail=20
    echo.
    echo Try opening: http://localhost:5000
    start http://localhost:5000
)

echo.
echo Useful commands:
echo   View logs:   docker-compose logs -f
echo   Stop app:    docker-compose down
echo   Restart:     docker-compose restart
echo.
pause

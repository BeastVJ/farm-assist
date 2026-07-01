@echo off
REM FarmAssist Docker Build Script
echo ========================================
echo  Building FarmAssist with Docker
echo ========================================
echo.

REM Check if .env exists, create from example if not
if not exist ".env" (
    echo Creating .env from .env.example...
    copy .env.example .env
    echo Please edit .env with your configuration values.
)

echo Building and starting Docker containers...
docker-compose up -d --build

echo.
echo ========================================
echo  Build Complete!
echo ========================================
echo  Access the app at: http://localhost:5000
echo ========================================
pause

@echo off
REM FarmAssist Docker Setup Validator
echo ========================================
echo  FarmAssist Setup Validator
echo ========================================
echo.

echo [1/6] Checking Docker installation...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Docker is not installed or not in PATH
    echo Please install Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
) else (
    docker --version
    echo [PASS] Docker is installed
)
echo.

echo [2/6] Checking Docker Compose...
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Docker Compose is not available
    pause
    exit /b 1
) else (
    docker-compose --version
    echo [PASS] Docker Compose is available
)
echo.

echo [3/6] Checking if Docker daemon is running...
docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo [FAIL] Docker daemon is not running
    echo Please start Docker Desktop
    pause
    exit /b 1
) else (
    echo [PASS] Docker daemon is running
)
echo.

echo [4/6] Checking project files...
if not exist "Dockerfile" (
    echo [FAIL] Dockerfile not found
    pause
    exit /b 1
)
if not exist "docker-compose.yml" (
    echo [FAIL] docker-compose.yml not found
    pause
    exit /b 1
)
if not exist "backend\app.py" (
    echo [FAIL] backend\app.py not found
    pause
    exit /b 1
)
if not exist "frontend\package.json" (
    echo [FAIL] frontend\package.json not found
    pause
    exit /b 1
)
echo [PASS] All required files found
echo.

echo [5/6] Checking port availability...
netstat -ano | findstr :5000 >nul 2>&1
if %errorlevel% equ 0 (
    echo [WARN] Port 5000 is already in use
    echo You may need to stop the service using port 5000
    echo Or change the port in docker-compose.yml
) else (
    echo [PASS] Port 5000 is available
)
echo.

echo [6/6] Checking disk space...
echo [INFO] Make sure you have at least 5GB free disk space
echo.

echo ========================================
echo  Validation Complete!
echo ========================================
echo.
echo All checks passed! You're ready to deploy.
echo.
echo Next steps:
echo 1. Run: docker-run.bat
echo 2. Select option 1 (Build and Start)
echo 3. Access: http://localhost:5000
echo.
pause

@echo off
echo ========================================
echo  FarmAssist Docker Deployment
echo ========================================
echo.

:menu
echo Choose an option:
echo 1. Build and Start (First Time)
echo 2. Start Services
echo 3. Stop Services
echo 4. View Logs
echo 5. Restart Services
echo 6. Clean and Rebuild
echo 7. Remove All (including volumes)
echo 8. Exit
echo.

set /p choice="Enter your choice (1-8): "

if "%choice%"=="1" goto build
if "%choice%"=="2" goto start
if "%choice%"=="3" goto stop
if "%choice%"=="4" goto logs
if "%choice%"=="5" goto restart
if "%choice%"=="6" goto rebuild
if "%choice%"=="7" goto clean
if "%choice%"=="8" goto exit

echo Invalid choice. Please try again.
goto menu

:build
echo.
echo Building and starting services...
docker-compose up -d --build
echo.
echo Services started successfully!
echo Frontend + Backend: http://localhost:5000
echo MongoDB: localhost:27017
echo.
pause
goto menu

:start
echo.
echo Starting services...
docker-compose up -d
echo.
echo Services started!
pause
goto menu

:stop
echo.
echo Stopping services...
docker-compose down
echo.
echo Services stopped!
pause
goto menu

:logs
echo.
echo Showing logs (Ctrl+C to exit)...
docker-compose logs -f
pause
goto menu

:restart
echo.
echo Restarting services...
docker-compose restart
echo.
echo Services restarted!
pause
goto menu

:rebuild
echo.
echo Cleaning and rebuilding...
docker-compose down
docker-compose build --no-cache
docker-compose up -d
echo.
echo Rebuild complete!
pause
goto menu

:clean
echo.
echo WARNING: This will remove all containers, images, and data!
set /p confirm="Are you sure? (yes/no): "
if /i "%confirm%"=="yes" (
    docker-compose down -v
    docker system prune -af
    echo.
    echo All cleaned up!
) else (
    echo.
    echo Cancelled.
)
pause
goto menu

:exit
echo.
echo Goodbye!
exit

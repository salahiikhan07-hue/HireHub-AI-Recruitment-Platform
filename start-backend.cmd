@echo off
setlocal DisableDelayedExpansion

title HireHub - Spring Boot Backend

cd /d "%~dp0backend"

echo ========================================
echo       HIREHUB BACKEND SERVER
echo ========================================
echo.

REM Check Maven installation

where mvn >nul 2>&1

if errorlevel 1 (
    echo Maven is not available on PATH.
    pause
    exit /b 1
)

REM PostgreSQL username

set "DB_USER=postgres"
set /p "DB_USER=PostgreSQL username [postgres]: "

REM Read password securely using PowerShell

set "DB_PASSWORD="

for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command "$p = Read-Host 'PostgreSQL password' -AsSecureString; [System.Net.NetworkCredential]::new('', $p).Password"`) do set "DB_PASSWORD=%%P"

if not defined DB_PASSWORD (
    echo Database password is required.
    pause
    exit /b 1
)

echo.
echo Starting HireHub Spring Boot Backend...
echo Server: http://localhost:8080
echo.

call mvn spring-boot:run

REM Clear database password

set "DB_PASSWORD="

endlocal

pause
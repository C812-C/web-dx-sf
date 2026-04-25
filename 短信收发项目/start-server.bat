@echo off
echo.
echo ╔═══════════════════════════════════════════════════════════╗
echo ║                                                           ║
echo ║    🚀 Starting SMS Management Platform...              ║
echo ║                                                           ║
echo ╚═══════════════════════════════════════════════════════════╝
echo.

REM Try Python first
where python >nul 2>&1
if %errorlevel% == 0 (
    echo Using Python server...
    python -m http.server 8000 --bind 0.0.0.0 --directory "%~dp0"
    goto end
)

REM Try Node.js if Python not found
where node >nul 2>&1
if %errorlevel% == 0 (
    echo Using Node.js server...
    node "%~dp0simple-server.js"
    goto end
)

echo.
echo ⚠️ Python or Node.js not found!
echo.
echo Please install one of them:
echo   Python: https://python.org/downloads/
echo   Node.js: https://nodejs.org/
echo.
pause

:end

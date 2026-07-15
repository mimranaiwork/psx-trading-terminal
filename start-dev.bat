@echo off
:: PSX Trading Terminal — Windows Quick Start
:: Usage: start-dev.bat

title PSX Trading Terminal - Dev

echo.
echo  ============================================
echo    PSX Hedge Fund Trading Terminal
echo    Windows Dev Environment Startup
echo  ============================================
echo.

:: Start AI Service
echo [PSX] Starting AI Service...
cd ai-service
if not exist venv (
    echo [PSX] Creating Python virtual environment...
    python -m venv venv
)
call venv\Scripts\activate.bat
pip install -r requirements.txt -q
if not exist .env copy .env.example .env
start "PSX AI Service" cmd /k "uvicorn main:app --host 0.0.0.0 --port 8000 --reload"
cd ..
echo [PSX] AI Service started ^> http://localhost:8000

:: Start Backend
echo [PSX] Starting .NET Backend...
cd backend\PSX.API
start "PSX Backend" cmd /k "dotnet run --urls http://0.0.0.0:5000"
cd ..\..
echo [PSX] Backend started ^> http://localhost:5000

:: Start Web App
echo [PSX] Starting Web App...
cd web-app
if not exist .env copy .env.example .env
start "PSX Web App" cmd /k "npm install && npm run dev"
cd ..
echo [PSX] Web App started ^> http://localhost:3000

echo.
echo  ============================================
echo   All services started in separate windows!
echo.
echo   Web App:    http://localhost:3000
echo   API:        http://localhost:5000
echo   Swagger:    http://localhost:5000/swagger
echo   AI Service: http://localhost:8000
echo   AI Docs:    http://localhost:8000/docs
echo  ============================================
echo.
pause

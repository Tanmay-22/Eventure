@echo off
title Eventure Development Server

echo.
echo 🎪 Starting Eventure Development Environment...
echo.

echo Installing dependencies...
cd backend
call npm install --silent
cd ../frontend  
call npm install --silent
cd ..

echo.
echo 🚀 Starting servers...
echo.

echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.

start "Eventure Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul
start "Eventure Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Development servers started!
echo 📱 Open http://localhost:3000 in your browser
echo.
pause
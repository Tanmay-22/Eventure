@echo off
title Eventure Local Debug

echo.
echo 🔧 Starting Eventure in Debug Mode...
echo.

echo Installing dependencies...
cd backend
call npm install --silent
cd ../frontend
call npm install --silent
cd ..

echo.
echo 🚀 Starting backend with debug logs...
start "Backend Debug" cmd /k "cd backend && set DEBUG=* && npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo 🌐 Starting frontend...
start "Frontend" cmd /k "cd frontend && npm run dev"

timeout /t 2 /nobreak > nul

echo.
echo 🧪 Running auth test...
node test-local-auth.js

echo.
echo ✅ Servers started!
echo Backend: http://localhost:5000 (with debug logs)
echo Frontend: http://localhost:3000
echo.
pause
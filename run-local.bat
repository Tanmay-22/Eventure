@echo off
echo Starting Event Management System Locally...

echo.
echo Installing Backend Dependencies...
cd backend
call npm install

echo.
echo Installing Frontend Dependencies...
cd ../frontend
call npm install

echo.
echo Starting Backend Server...
cd ../backend
start "Backend" cmd /k "npm run dev"

echo.
echo Starting Frontend Server...
cd ../frontend
start "Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to close this window...
pause > nul
@echo off
echo 🔄 Restarting backend with latest changes...

taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul

cd backend
start "Eventure Backend" cmd /k "npm run dev"

echo ✅ Backend restarted with debug logs
echo 🌐 Backend: http://localhost:5000
echo.
pause
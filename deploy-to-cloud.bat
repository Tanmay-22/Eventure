@echo off
title Deploy Eventure to AWS

echo.
echo 🚀 Deploying Eventure to AWS Cloud...
echo.

echo 1. Updating Lambda function...
cd backend-lambda
call npm install --production --silent
powershell Compress-Archive -Path * -DestinationPath ../lambda-deploy.zip -Force
cd ..
aws lambda update-function-code --function-name event-api --zip-file fileb://lambda-deploy.zip --region us-east-1

echo.
echo 2. Building frontend for production...
cd frontend
set VITE_API_URL=https://2dimvo4v1g.execute-api.us-east-1.amazonaws.com/prod
call npm run build

echo.
echo 3. Deploying to S3...
aws s3 sync dist/ s3://event-frontend-029448391811 --delete --region us-east-1

echo.
echo ✅ Deployment Complete!
echo 🌐 Live URL: http://event-frontend-029448391811.s3-website-us-east-1.amazonaws.com
echo.
pause
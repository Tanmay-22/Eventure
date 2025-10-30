#!/bin/bash

# AWS Event Management System Deployment Script

echo "Starting AWS deployment..."

# 1. Deploy CloudFormation Stack
echo "Deploying infrastructure..."
aws cloudformation deploy \
  --template-file cloudformation-template.yaml \
  --stack-name event-management-system \
  --capabilities CAPABILITY_IAM \
  --region us-east-1

# Get stack outputs
API_URL=$(aws cloudformation describe-stacks \
  --stack-name event-management-system \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiUrl`].OutputValue' \
  --output text \
  --region us-east-1)

BUCKET_NAME=$(aws cloudformation describe-stacks \
  --stack-name event-management-system \
  --query 'Stacks[0].Outputs[?OutputKey==`FrontendBucket`].OutputValue' \
  --output text \
  --region us-east-1)

echo "API URL: $API_URL"
echo "S3 Bucket: $BUCKET_NAME"

# 2. Package and deploy Lambda function
echo "Deploying Lambda function..."
cd backend-lambda
npm install --production
zip -r ../lambda-deployment.zip .
cd ..

aws lambda update-function-code \
  --function-name event-management-api \
  --zip-file fileb://lambda-deployment.zip \
  --region us-east-1

# 3. Build and deploy frontend
echo "Building and deploying frontend..."
cd frontend

# Update config with actual API URL
sed -i "s|https://your-api-id.execute-api.us-east-1.amazonaws.com/prod|$API_URL|g" src/config.js

npm install
npm run build

# Upload to S3
aws s3 sync dist/ s3://$BUCKET_NAME --delete

echo "Deployment complete!"
echo "Frontend URL: http://$BUCKET_NAME.s3-website-us-east-1.amazonaws.com"
echo "API URL: $API_URL"
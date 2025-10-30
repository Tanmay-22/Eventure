# Complete AWS Free Tier Deployment Guide

## Step 1: Create AWS Account
1. Go to https://aws.amazon.com
2. Click "Create an AWS Account"
3. Enter email, password, account name
4. Add payment method (won't be charged in free tier)
5. Verify phone number
6. Choose Basic support plan (free)

## Step 2: Create IAM User
1. Login to AWS Console
2. Search "IAM" → Click IAM service
3. Click "Users" → "Add users"
4. Username: `event-management-user`
5. Check "Programmatic access"
6. Click "Next: Permissions"
7. Click "Attach existing policies directly"
8. Search and select: `AdministratorAccess`
9. Click "Next" → "Create user"
10. **SAVE** Access Key ID and Secret Access Key

## Step 3: Install Node.js
**Windows:**
1. Go to https://nodejs.org
2. Download LTS version
3. Run installer with default settings
4. Open Command Prompt, type: `node --version`

**Mac:**
```bash
# Install Homebrew first
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
# Install Node.js
brew install node
```

**Linux:**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

## Step 4: Install AWS CLI
**Windows:**
1. Download: https://awscli.amazonaws.com/AWSCLIV2.msi
2. Run installer
3. Open Command Prompt, type: `aws --version`

**Mac:**
```bash
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /
```

**Linux:**
```bash
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

## Step 5: Configure AWS CLI
```bash
aws configure
# AWS Access Key ID: [paste from Step 2]
# AWS Secret Access Key: [paste from Step 2]
# Default region name: us-east-1
# Default output format: json
```

## Step 6: Deploy Infrastructure
```bash
# Navigate to your project folder
cd c:\Users\tanma\Desktop\AWS\Project

# Deploy the infrastructure
aws cloudformation deploy \
  --template-file cloudformation-template.yaml \
  --stack-name event-management-system \
  --capabilities CAPABILITY_IAM \
  --region us-east-1
```

## Step 7: Get Stack Outputs
```bash
aws cloudformation describe-stacks \
  --stack-name event-management-system \
  --region us-east-1
```

## Step 8: Deploy Lambda Function
```bash
cd backend-lambda
npm install
zip -r ../lambda-deployment.zip .
cd ..

aws lambda update-function-code \
  --function-name event-management-api \
  --zip-file fileb://lambda-deployment.zip \
  --region us-east-1
```

## Step 9: Update Frontend Config
1. Copy the ApiUrl from Step 7 output
2. Open `frontend/src/config.js`
3. Replace the URL with your actual API Gateway URL

## Step 10: Deploy Frontend
```bash
cd frontend
npm install
npm run build

# Replace BUCKET_NAME with your actual bucket name from Step 3
aws s3 sync dist/ s3://BUCKET_NAME --delete
```

## Step 11: Enable S3 Website Hosting
```bash
aws s3 website s3://BUCKET_NAME \
  --index-document index.html \
  --error-document index.html
```

## Access Your Application
- Frontend: `http://BUCKET_NAME.s3-website-us-east-1.amazonaws.com`
- API: `https://API_ID.execute-api.us-east-1.amazonaws.com/prod`

## Free Tier Limits
- DynamoDB: 25 GB storage, 25 RCU/WCU
- Lambda: 1M requests/month, 400,000 GB-seconds
- API Gateway: 1M requests/month
- S3: 5 GB storage, 20,000 GET requests
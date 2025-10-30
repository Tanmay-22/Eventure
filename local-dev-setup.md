# Local Development Setup

## 1. Backend (Express Server)
```bash
cd backend
npm install
npm run dev
# Runs on http://localhost:5000
```

## 2. Frontend (React Dev Server)
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
```

## 3. Database Options

### Option A: Use AWS DynamoDB (Recommended)
- Keep using cloud database
- No local setup needed
- Uses your existing AWS credentials

### Option B: Local DynamoDB
```bash
# Install DynamoDB Local
npm install -g dynamodb-local
dynamodb-local
# Runs on http://localhost:8000
```

## Environment Variables
Create `.env` files for local development
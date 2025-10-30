# 🎪 Eventure - Local Development Guide

## 🚀 Quick Start

### Option 1: One-Click Start
```bash
# Double-click this file to start everything
start-dev.bat
```

### Option 2: Manual Start
```bash
# Terminal 1 - Backend
cd backend
npm install
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm install
npm run dev
```

## 🌐 Development URLs
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: AWS DynamoDB (cloud)

## 🛠️ Development Features

### Hot Reload
- Frontend: Auto-refreshes on file changes
- Backend: Auto-restarts with nodemon

### Database
- Uses your existing AWS DynamoDB tables
- No local database setup needed
- Same data as production

### File Structure
```
Project/
├── frontend/          # React app (Vite)
├── backend/           # Express server (dev only)
├── backend-lambda/    # Lambda function (production)
├── start-dev.bat      # Start development
└── deploy-to-cloud.bat # Deploy to AWS
```

## 🔄 Development Workflow

1. **Develop Locally**
   ```bash
   start-dev.bat
   # Work on your features
   ```

2. **Test Changes**
   - Frontend: http://localhost:3000
   - Make changes, see instant updates

3. **Deploy to Cloud**
   ```bash
   deploy-to-cloud.bat
   # Pushes to AWS automatically
   ```

## 📝 Making Changes

### Frontend Changes
- Edit files in `frontend/src/`
- Changes appear instantly in browser
- Styles in `frontend/src/styles/global.css`

### Backend Changes  
- Edit files in `backend-lambda/`
- Server restarts automatically
- API routes in `backend-lambda/index.js`

### Database
- Uses AWS DynamoDB (Users, Events tables)
- View data in AWS Console
- No local database needed

## 🎨 Customization

### Colors & Theme
Edit `frontend/src/styles/global.css`:
```css
:root {
  --primary-red: #f84464;    /* Main color */
  --dark-bg: #1a1a1a;       /* Background */
  --card-bg: #2b2b2b;       /* Cards */
}
```

### Add New Features
1. Add API routes in `backend-lambda/index.js`
2. Add React components in `frontend/src/`
3. Test locally first
4. Deploy when ready

## 🚀 Deployment

When your project is complete:
```bash
deploy-to-cloud.bat
```

This will:
- Build production frontend
- Deploy Lambda function
- Upload to S3
- Give you live URL

## 🔧 Troubleshooting

### Backend won't start
```bash
cd backend
npm install
```

### Frontend won't start  
```bash
cd frontend
npm install
```

### AWS errors
- Check AWS CLI: `aws configure`
- Verify credentials are set

## 💡 Tips

- Keep both terminals open while developing
- Use browser dev tools for debugging
- Check backend terminal for API logs
- Changes save automatically
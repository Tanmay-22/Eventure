# 🚀 Run Eventure Locally - Simple Steps

## Step 1: Kill Any Running Processes
```bash
# Kill any node processes using port 5000
taskkill /f /im node.exe
```

## Step 2: Start Backend
```bash
# Open Terminal 1
cd backend
npm install
npm run dev
```
**Should show:** `🚀 Backend running on http://localhost:5000`

## Step 3: Start Frontend (New Terminal)
```bash
# Open Terminal 2  
cd frontend
npm install
npm run dev
```
**Should show:** `Local: http://localhost:3000`

## Step 4: Open Browser
Go to: **http://localhost:3000**

## 🔧 If Port 5000 is Busy:
```bash
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace XXXX with PID number)
taskkill /PID XXXX /F

# Then restart backend
cd backend
npm run dev
```

## 🎪 Test the App:
1. Register as "Event Organizer"
2. Create event with poster
3. View events and hover to see poster
4. RSVP to events

## 📱 URLs:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Database**: AWS DynamoDB (cloud)
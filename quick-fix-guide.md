# 🔧 Quick Fix for "Access Forbidden" Error

## 🚀 Start Debug Mode
```bash
# Run this to start with debug logs:
start-local-debug.bat
```

## 🔍 Common Issues & Fixes

### Issue 1: Wrong User Role
**Problem**: User registered as "Student" instead of "Event Organizer"
**Fix**: 
1. Go to Register page
2. Select "🎪 Event Organizer" from dropdown
3. Create new account

### Issue 2: Token Issues
**Problem**: Invalid or expired JWT token
**Fix**:
1. Logout and login again
2. Clear browser localStorage
3. Register new account

### Issue 3: Backend Not Running
**Problem**: API calls failing
**Fix**:
```bash
cd backend
npm install
npm run dev
```

## 🧪 Test Authentication
```bash
# Run this to test auth flow:
node test-local-auth.js
```

## 📱 Manual Test Steps
1. Start servers: `start-local-debug.bat`
2. Go to http://localhost:3000
3. Click "Create Account"
4. Fill details and select "🎪 Event Organizer"
5. Register and login
6. Try creating event

## 🔍 Debug Logs
Check backend terminal for:
- `🔍 POST /auth/register` - Registration attempt
- `✅ Response 201` - Successful registration  
- `🔍 POST /events` - Event creation attempt
- `User creating event: { role: 'organizer' }` - Role verification

## 🚨 If Still Failing
1. Check browser Network tab for exact error
2. Look at backend terminal logs
3. Verify user role in registration response
4. Clear browser cache and cookies
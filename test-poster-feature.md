# 🖼️ Poster Feature Added to Eventure!

## ✨ New Features Added:

### 📸 Poster Upload (Create Event)
- File input for image upload (JPG, PNG, GIF)
- 5MB size limit
- Live preview before creating event
- Base64 encoding for storage

### 🎨 Poster Display (Events Page)
- Default: Shows emoji icon
- On Hover: Reveals uploaded poster
- Smooth fade transition effect
- Maintains aspect ratio

### 💾 Database Storage
- Poster stored as Base64 string in DynamoDB
- Added to event creation API
- Backward compatible (events without posters work fine)

## 🚀 How to Test:

### 1. Start Development Servers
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

### 2. Test Poster Feature
1. Go to http://localhost:3000
2. Login/Register as Event Organizer
3. Click "Create Event"
4. Upload a poster image (JPG/PNG)
5. Fill event details
6. Create event
7. Go to Events page
8. Hover over your event card to see poster!

## 🎪 Visual Effect:
- **Default**: Event shows emoji (🎵, 💻, 🍕, etc.)
- **On Hover**: Poster fades in smoothly
- **BookMyShow Style**: Movie poster effect

## 📱 Technical Details:
- Images converted to Base64 for storage
- No external image hosting needed
- Works with existing AWS DynamoDB
- Responsive design maintained

## 🔄 Deploy to Cloud:
When ready, run:
```bash
deploy-to-cloud.bat
```

The poster feature is now fully integrated into Eventure!
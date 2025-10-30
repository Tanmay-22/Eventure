# Event Management System

A minimal event management system with role-based access control.

## Features (MVP)

### User Roles
- **Student**: Browse events, RSVP, view registered events
- **Event Organizer**: Create/edit/delete events, view attendees
- **Admin**: Manage all events and users

### Core Features
- User authentication (login/register)
- Browse all events
- View event details
- Create events (organizers only)
- RSVP to events
- "My Events" page for registered events

## Setup Instructions

### Backend
```bash
cd backend
npm install
# Start MongoDB locally
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

### Environment Variables
Create `.env` file in backend directory:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eventmanagement
JWT_SECRET=your_jwt_secret_key_here
```

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user

### Events
- GET `/api/events` - Get all events
- GET `/api/events/:id` - Get event by ID
- POST `/api/events` - Create event (organizers only)
- POST `/api/events/:id/rsvp` - RSVP to event
- GET `/api/events/user/my-events` - Get user's registered events

## Technology Stack
- Backend: Node.js, Express, MongoDB, JWT
- Frontend: React, Vite, React Router
- Authentication: JWT tokens
- Database: MongoDB with Mongoose
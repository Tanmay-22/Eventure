# Email Notification System Implementation

## Overview
Added automated email notification system that sends reminders to registered attendees 30 minutes before their events.

## Features Implemented

### 1. Email Notification Function
- **Endpoint**: `POST /api/send-reminders`
- **Functionality**: Sends HTML email reminders to all registered attendees
- **Email Subject**: "Your registered event today"
- **Email Content**: 
  - Event title, location, date/time
  - Event description and organizer name
  - Professional HTML formatting with emojis

### 2. Automatic Scheduling
- **Trigger**: When an event is created
- **Schedule**: 30 minutes before event start time
- **Service**: AWS EventBridge (CloudWatch Events)
- **Auto-cleanup**: Rules are created per event

### 3. Email Template
```html
<h2>🎪 Event Reminder</h2>
<p>Hi {attendee_name},</p>
<p>This is a reminder that your registered event is starting in 30 minutes!</p>

<div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
  <h3>📅 {event_title}</h3>
  <p><strong>📍 Location:</strong> {event_location}</p>
  <p><strong>🕐 Date & Time:</strong> {event_datetime}</p>
  <p><strong>📝 Description:</strong> {event_description}</p>
  <p><strong>👤 Organizer:</strong> {organizer_name}</p>
</div>

<p>See you there! 🎉</p>
<p>Best regards,<br>Eventure Team</p>
```

## Technical Implementation

### Backend Changes
1. **Added AWS SES client** for email sending
2. **Added AWS EventBridge client** for scheduling
3. **New endpoint** `/api/send-reminders` for processing reminders
4. **Modified createEvent** to schedule reminders automatically
5. **Email verification** for sender address

### AWS Services Used
- **Amazon SES**: Email delivery service
- **Amazon EventBridge**: Event scheduling service
- **AWS Lambda**: Email processing function
- **DynamoDB**: User and event data storage

### Permissions Added
- `ses:SendEmail` - Send emails to attendees
- `ses:SendRawEmail` - Send formatted emails
- `events:PutRule` - Create scheduled rules
- `events:PutTargets` - Add Lambda targets
- `events:DeleteRule` - Clean up rules
- `events:RemoveTargets` - Remove targets

## Deployment Status
- ✅ Code implemented and ready
- ✅ IAM permissions added to Lambda role
- ✅ SES email address verified
- ⏳ Lambda deployment pending (network issues)

## Testing
Use `test-email-notification.js` to test email functionality locally.

## Usage Flow
1. Event organizer creates an event
2. System automatically schedules reminder 30 minutes before event
3. At scheduled time, EventBridge triggers Lambda function
4. Lambda fetches all registered attendees
5. Sends personalized email to each attendee
6. Returns success/failure status

## Email Requirements
- Sender email must be verified in SES
- Currently using: `noreply@eventure.com`
- For production: Verify domain or use SES sandbox mode
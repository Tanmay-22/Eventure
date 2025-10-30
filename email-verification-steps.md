# Email Verification Steps for Demo

## Current Status
- ✅ Your email `tanmay.pandey2023@vitstudent.ac.in` has been added to SES
- ✅ Sender email `noreply@eventure.com` has been added to SES
- ⏳ Both emails are **PENDING VERIFICATION**

## Next Steps

### 1. Check Your Email Inbox
- Check your VIT email: `tanmay.pandey2023@vitstudent.ac.in`
- Look for email from: `no-reply-aws@amazon.com`
- Subject: "Amazon SES Address Verification Request in region US East (N. Virginia)"
- **Check spam/junk folder if not in inbox**

### 2. Click Verification Link
- Open the verification email
- Click the verification link inside
- You'll see "Congratulations! You have successfully verified..."

### 3. Send Demo Email
Once verified, run:
```bash
node send-demo-email.js
```

## Alternative: Use Your Own Verified Email
If you have a Gmail/personal email already verified in AWS SES, I can modify the script to use that instead.

## Demo Email Preview
- Open `demo-email-preview.html` in your browser to see how the email will look
- The actual email will be sent to: `tanmay.pandey2023@vitstudent.ac.in`

## Email Content Preview
**Subject:** "Your registered event today"

**Content:**
- Event: AWS Cloud Computing Workshop
- Location: VIT University, Vellore - Tech Block A, Room 301
- Organizer: Tech Club VIT
- Professional HTML formatting with event details
- Personalized greeting with your name

## Verification Timeline
- Verification emails are sent instantly
- Verification is immediate after clicking the link
- Demo email can be sent immediately after verification
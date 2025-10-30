const AWS = require('aws-sdk');

// Configure AWS
AWS.config.update({ region: 'us-east-1' });
const ses = new AWS.SES();

async function testEmailNotification() {
  try {
    const emailParams = {
      Source: 'noreply@eventure.com',
      Destination: {
        ToAddresses: ['test@example.com'] // Replace with your email
      },
      Message: {
        Subject: {
          Data: 'Your registered event today'
        },
        Body: {
          Html: {
            Data: `
              <h2>🎪 Event Reminder</h2>
              <p>Hi Test User,</p>
              <p>This is a reminder that your registered event is starting in 30 minutes!</p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3>📅 Test Event</h3>
                <p><strong>📍 Location:</strong> Test Location</p>
                <p><strong>🕐 Date & Time:</strong> ${new Date().toLocaleString()}</p>
                <p><strong>📝 Description:</strong> This is a test event</p>
                <p><strong>👤 Organizer:</strong> Test Organizer</p>
              </div>
              
              <p>See you there! 🎉</p>
              <p>Best regards,<br>Eventure Team</p>
            `
          }
        }
      }
    };
    
    const result = await ses.sendEmail(emailParams).promise();
    console.log('✅ Email sent successfully:', result.MessageId);
  } catch (error) {
    console.error('❌ Email failed:', error.message);
  }
}

testEmailNotification();
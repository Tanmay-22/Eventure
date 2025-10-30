const AWS = require('aws-sdk');

AWS.config.update({ region: 'us-east-1' });
const ses = new AWS.SES();

async function sendDemoEmail() {
  try {
    const emailParams = {
      Source: 'tanmay.pandey2023@vitstudent.ac.in',
      Destination: {
        ToAddresses: ['tanmay.pandey2023@vitstudent.ac.in']
      },
      Message: {
        Subject: {
          Data: 'Your registered event today'
        },
        Body: {
          Html: {
            Data: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f84464;">🎪 Event Reminder</h2>
                <p>Hi Tanmay,</p>
                <p>This is a reminder that your registered event is starting in 30 minutes!</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f84464;">
                  <h3 style="color: #333; margin-top: 0;">📅 AWS Cloud Computing Workshop</h3>
                  <p><strong>📍 Location:</strong> VIT University, Vellore - Tech Block A, Room 301</p>
                  <p><strong>🕐 Date & Time:</strong> ${new Date(Date.now() + 30*60*1000).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
                  <p><strong>📝 Description:</strong> Learn AWS services including Lambda, DynamoDB, and S3. Hands-on workshop with real-world projects and certification guidance.</p>
                  <p><strong>👤 Organizer:</strong> Tech Club VIT</p>
                  <p><strong>🎯 What to bring:</strong> Laptop, AWS account (free tier), and enthusiasm!</p>
                </div>
                
                <div style="background: #e8f5e8; padding: 15px; border-radius: 8px; margin: 20px 0;">
                  <p style="margin: 0;"><strong>💡 Quick Tip:</strong> Make sure your laptop is charged and you have stable internet connection for the hands-on session!</p>
                </div>
                
                <p>See you there! 🎉</p>
                <p style="color: #666;">
                  Best regards,<br>
                  <strong>Eventure Team</strong><br>
                  <em>Your Event Management Platform</em>
                </p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                <p style="font-size: 12px; color: #999;">
                  This is a demo email from the Eventure Event Management System.<br>
                  Built with AWS Lambda, DynamoDB, SES, and React.
                </p>
              </div>
            `
          }
        }
      }
    };
    
    const result = await ses.sendEmail(emailParams).promise();
    console.log('✅ Demo email sent successfully!');
    console.log('📧 Message ID:', result.MessageId);
    console.log('📬 Sent to: tanmay.pandey2023@vitstudent.ac.in');
    console.log('🎯 Check your inbox (and spam folder)!');
  } catch (error) {
    console.error('❌ Email failed:', error.message);
    if (error.code === 'MessageRejected') {
      console.log('💡 Note: Email address might need verification in SES sandbox mode');
    }
  }
}

sendDemoEmail();
const AWS = require('aws-sdk');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const ses = new AWS.SES({ region: 'us-east-1' });
const eventbridge = new AWS.EventBridge({ region: 'us-east-1' });

const dynamodb = new AWS.DynamoDB.DocumentClient();
const s3 = new AWS.S3();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const BUCKET_NAME = 'eventure-posters-' + (process.env.AWS_ACCOUNT_ID || '029448391811');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS'
};

exports.handler = async (event) => {
  console.log('Event:', JSON.stringify(event, null, 2));
  
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders };
  }

  const { httpMethod, path, headers, body } = event;
  const parsedBody = body ? JSON.parse(body) : {};
  
  console.log('Method:', httpMethod, 'Path:', path, 'Body:', parsedBody);

  try {
    console.log('Processing request:', { httpMethod, path, hasAuth: !!headers.Authorization || !!headers.authorization });
    
    // Auth routes
    if (path.includes('/auth/register') && httpMethod === 'POST') {
      return await register(parsedBody);
    }
    if (path.includes('/auth/login') && httpMethod === 'POST') {
      return await login(parsedBody);
    }

    // Event routes
    if (path.includes('/events') && httpMethod === 'GET' && !path.includes('/rsvp') && !path.includes('/my-events') && !path.includes('/attendees')) {
      return await getEvents();
    }
    if (path.includes('/events') && httpMethod === 'POST' && !path.includes('/rsvp')) {
      return await createEvent(parsedBody, headers);
    }
    if (path.includes('/rsvp') && httpMethod === 'POST') {
      const pathParts = path.split('/');
      const eventId = pathParts[pathParts.indexOf('events') + 1];
      return await rsvpEvent(eventId, headers);
    }
    if (path.includes('/my-events') && httpMethod === 'GET') {
      return await getMyEvents(headers);
    }
    if (path.includes('/upload-poster') && httpMethod === 'POST') {
      return await uploadPoster(parsedBody, headers);
    }
    if (path.includes('/events/') && path.includes('/delete') && httpMethod === 'DELETE') {
      const pathParts = path.split('/');
      const eventId = pathParts[pathParts.indexOf('events') + 1];
      return await deleteEvent(eventId, headers);
    }
    if (path.includes('/events/') && path.includes('/attendees') && httpMethod === 'GET') {
      const pathParts = path.split('/');
      const eventId = pathParts[pathParts.indexOf('events') + 1];
      return await getEventAttendees(eventId, headers);
    }
    if (path.includes('/send-reminders') && httpMethod === 'POST') {
      return await sendEventReminders(parsedBody);
    }

    return {
      statusCode: 404,
      headers: corsHeaders,
      body: JSON.stringify({ message: `Route not found: ${httpMethod} ${path}` })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: error.message })
    };
  }
};

async function register({ name, email, password, role = 'student' }) {
  try {
    console.log('Register attempt:', { name, email, role });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();

    const params = {
      TableName: 'Users',
      Item: {
        id: userId,
        name,
        email,
        password: hashedPassword,
        role,
        createdAt: new Date().toISOString()
      }
    };

    await dynamodb.put(params).promise();
    const token = jwt.sign({ id: userId }, JWT_SECRET);
    
    console.log('Registration successful for:', email);
    
    return {
      statusCode: 201,
      headers: corsHeaders,
      body: JSON.stringify({
        token,
        user: { id: userId, name, email, role }
      })
    };
  } catch (error) {
    console.error('Registration error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Registration failed: ' + error.message })
    };
  }
}

async function login({ email, password }) {
  const params = {
    TableName: 'Users',
    IndexName: 'EmailIndex',
    KeyConditionExpression: 'email = :email',
    ExpressionAttributeValues: { ':email': email }
  };

  const result = await dynamodb.query(params).promise();
  if (result.Items.length === 0) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Invalid credentials' })
    };
  }

  const user = result.Items[0];
  const isValid = await bcrypt.compare(password, user.password);
  
  if (!isValid) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Invalid credentials' })
    };
  }

  const token = jwt.sign({ id: user.id }, JWT_SECRET);
  
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    })
  };
}

async function getEvents() {
  const params = { TableName: 'Events' };
  const result = await dynamodb.scan(params).promise();
  
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify(result.Items)
  };
}

async function createEvent(eventData, headers) {
  console.log('Create event called with headers:', Object.keys(headers));
  const authHeader = headers.Authorization || headers.authorization;
  console.log('Auth header found:', !!authHeader);
  
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized - Please login' })
    };
  }
  
  console.log('User creating event:', { id: user.id, role: user.role, name: user.name });
  
  if (user.role !== 'organizer' && user.role !== 'admin') {
    return {
      statusCode: 403,
      headers: corsHeaders,
      body: JSON.stringify({ message: `Access forbidden - Role '${user.role}' cannot create events. Please register as Event Organizer.` })
    };
  }

  const eventId = uuidv4();
  const params = {
    TableName: 'Events',
    Item: {
      id: eventId,
      ...eventData,
      organizer: user.id,
      organizerName: user.name,
      attendees: [],
      posterUrl: eventData.posterUrl || null,
      createdAt: new Date().toISOString()
    }
  };

  await dynamodb.put(params).promise();
  
  // Schedule email reminder 30 minutes before event
  try {
    const eventDate = new Date(eventData.date);
    const reminderTime = new Date(eventDate.getTime() - 30 * 60 * 1000); // 30 minutes before
    
    if (reminderTime > new Date()) {
      const ruleName = `event-reminder-${eventId}`;
      const scheduleExpression = `at(${reminderTime.getUTCFullYear()}-${String(reminderTime.getUTCMonth() + 1).padStart(2, '0')}-${String(reminderTime.getUTCDate()).padStart(2, '0')}T${String(reminderTime.getUTCHours()).padStart(2, '0')}:${String(reminderTime.getUTCMinutes()).padStart(2, '0')}:${String(reminderTime.getUTCSeconds()).padStart(2, '0')})`;
      
      // Create EventBridge rule
      await eventbridge.putRule({
        Name: ruleName,
        ScheduleExpression: scheduleExpression,
        State: 'ENABLED',
        Description: `Reminder for event ${eventData.title}`
      }).promise();
      
      // Add Lambda target
      await eventbridge.putTargets({
        Rule: ruleName,
        Targets: [{
          Id: '1',
          Arn: `arn:aws:lambda:us-east-1:${process.env.AWS_ACCOUNT_ID || '029448391811'}:function:EventManagementAPI`,
          Input: JSON.stringify({
            httpMethod: 'POST',
            path: '/send-reminders',
            body: JSON.stringify({ eventId })
          })
        }]
      }).promise();
    }
  } catch (scheduleError) {
    console.error('Failed to schedule reminder:', scheduleError);
  }
  
  return {
    statusCode: 201,
    headers: corsHeaders,
    body: JSON.stringify(params.Item)
  };
}

async function rsvpEvent(eventId, headers) {
  const authHeader = headers.Authorization || headers.authorization;
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized' })
    };
  }

  const getParams = {
    TableName: 'Events',
    Key: { id: eventId }
  };

  const event = await dynamodb.get(getParams).promise();
  if (!event.Item) {
    return {
      statusCode: 404,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Event not found' })
    };
  }

  const attendees = event.Item.attendees || [];
  if (attendees.includes(user.id)) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Already registered' })
    };
  }

  if (attendees.length >= event.Item.maxAttendees) {
    return {
      statusCode: 400,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Event is full' })
    };
  }

  const updateParams = {
    TableName: 'Events',
    Key: { id: eventId },
    UpdateExpression: 'SET attendees = list_append(if_not_exists(attendees, :empty_list), :user_id)',
    ExpressionAttributeValues: {
      ':user_id': [user.id],
      ':empty_list': []
    }
  };

  await dynamodb.update(updateParams).promise();
  
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify({ message: 'RSVP successful' })
  };
}

async function getMyEvents(headers) {
  const authHeader = headers.Authorization || headers.authorization;
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized' })
    };
  }

  const params = {
    TableName: 'Events',
    FilterExpression: 'contains(attendees, :userId)',
    ExpressionAttributeValues: { ':userId': user.id }
  };

  const result = await dynamodb.scan(params).promise();
  
  return {
    statusCode: 200,
    headers: corsHeaders,
    body: JSON.stringify(result.Items)
  };
}

async function uploadPoster({ image, fileName }, headers) {
  const authHeader = headers.Authorization || headers.authorization;
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized - Please login' })
    };
  }
  
  console.log('User uploading poster:', { id: user.id, role: user.role, fileName });

  try {
    // Simplified: Just return the base64 image directly
    console.log('Returning base64 image directly');
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ imageUrl: image })
    };
  } catch (error) {
    console.error('Upload error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Upload failed: ' + error.message })
    };
  }
}

async function deleteEvent(eventId, headers) {
  const authHeader = headers.Authorization || headers.authorization;
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized' })
    };
  }

  try {
    // Get event to check ownership
    const getParams = {
      TableName: 'Events',
      Key: { id: eventId }
    };
    
    const event = await dynamodb.get(getParams).promise();
    if (!event.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Event not found' })
      };
    }
    
    // Check if user owns the event or is admin
    if (event.Item.organizer !== user.id && user.role !== 'admin') {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'You can only delete your own events' })
      };
    }
    
    // Delete the event
    const deleteParams = {
      TableName: 'Events',
      Key: { id: eventId }
    };
    
    await dynamodb.delete(deleteParams).promise();
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Event deleted successfully' })
    };
  } catch (error) {
    console.error('Delete event error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to delete event' })
    };
  }
}

async function getEventAttendees(eventId, headers) {
  const authHeader = headers.Authorization || headers.authorization;
  const user = await verifyToken(authHeader);
  if (!user) {
    return {
      statusCode: 401,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Unauthorized' })
    };
  }

  try {
    // Get event to check ownership
    const getEventParams = {
      TableName: 'Events',
      Key: { id: eventId }
    };
    
    const event = await dynamodb.get(getEventParams).promise();
    if (!event.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Event not found' })
      };
    }
    
    // Check if user owns the event or is admin
    if (event.Item.organizer !== user.id && user.role !== 'admin') {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'You can only view attendees for your own events' })
      };
    }
    
    // Get attendee details
    const attendeeIds = event.Item.attendees || [];
    const attendees = [];
    
    for (const attendeeId of attendeeIds) {
      const userParams = {
        TableName: 'Users',
        Key: { id: attendeeId }
      };
      const userResult = await dynamodb.get(userParams).promise();
      if (userResult.Item) {
        attendees.push({
          id: userResult.Item.id,
          name: userResult.Item.name,
          email: userResult.Item.email,
          registeredAt: new Date().toISOString() // You might want to store this in the event
        });
      }
    }
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({
        eventTitle: event.Item.title,
        eventDate: event.Item.date,
        eventLocation: event.Item.location,
        attendees
      })
    };
  } catch (error) {
    console.error('Get attendees error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to get attendees' })
    };
  }
}

async function sendEventReminders(eventData) {
  try {
    const { eventId } = eventData;
    
    // Get event details
    const eventParams = {
      TableName: 'Events',
      Key: { id: eventId }
    };
    
    const event = await dynamodb.get(eventParams).promise();
    if (!event.Item) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'Event not found' })
      };
    }
    
    const eventItem = event.Item;
    const attendeeIds = eventItem.attendees || [];
    
    if (attendeeIds.length === 0) {
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ message: 'No attendees to notify' })
      };
    }
    
    // Get attendee emails
    const attendeeEmails = [];
    for (const attendeeId of attendeeIds) {
      const userParams = {
        TableName: 'Users',
        Key: { id: attendeeId }
      };
      const userResult = await dynamodb.get(userParams).promise();
      if (userResult.Item) {
        attendeeEmails.push({
          email: userResult.Item.email,
          name: userResult.Item.name
        });
      }
    }
    
    // Send emails
    const emailPromises = attendeeEmails.map(attendee => {
      const emailParams = {
        Source: 'noreply@eventure.com',
        Destination: {
          ToAddresses: [attendee.email]
        },
        Message: {
          Subject: {
            Data: 'Your registered event today'
          },
          Body: {
            Html: {
              Data: `
                <h2>🎪 Event Reminder</h2>
                <p>Hi ${attendee.name},</p>
                <p>This is a reminder that your registered event is starting in 30 minutes!</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                  <h3>📅 ${eventItem.title}</h3>
                  <p><strong>📍 Location:</strong> ${eventItem.location}</p>
                  <p><strong>🕐 Date & Time:</strong> ${new Date(eventItem.date).toLocaleString()}</p>
                  <p><strong>📝 Description:</strong> ${eventItem.description}</p>
                  <p><strong>👤 Organizer:</strong> ${eventItem.organizerName}</p>
                </div>
                
                <p>See you there! 🎉</p>
                <p>Best regards,<br>Eventure Team</p>
              `
            }
          }
        }
      };
      
      return ses.sendEmail(emailParams).promise();
    });
    
    await Promise.all(emailPromises);
    
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ 
        message: `Sent reminders to ${attendeeEmails.length} attendees`,
        count: attendeeEmails.length
      })
    };
  } catch (error) {
    console.error('Send reminders error:', error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'Failed to send reminders: ' + error.message })
    };
  }
}

async function verifyToken(authHeader) {
  console.log('Auth header received:', authHeader ? 'Bearer ***' : 'None');
  
  if (!authHeader) {
    console.log('No authorization header');
    return null;
  }
  
  const token = authHeader.replace('Bearer ', '');
  console.log('Token extracted, length:', token.length);
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    console.log('Token decoded successfully, user ID:', decoded.id);
    
    const params = {
      TableName: 'Users',
      Key: { id: decoded.id }
    };
    
    const result = await dynamodb.get(params).promise();
    console.log('User found in DB:', result.Item ? { id: result.Item.id, role: result.Item.role } : 'Not found');
    return result.Item;
  } catch (error) {
    console.error('Token verification failed:', error.message);
    return null;
  }
}
const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function testAuth() {
  try {
    // Test registration as organizer
    console.log('1. Testing registration as organizer...');
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      name: 'Test Organizer',
      email: 'organizer@test.com',
      password: 'password123',
      role: 'organizer'
    });
    console.log('✅ Registration successful:', registerResponse.data.user);
    
    const token = registerResponse.data.token;
    
    // Test event creation
    console.log('\n2. Testing event creation...');
    const eventResponse = await axios.post(`${API_URL}/api/events`, {
      title: 'Test Event',
      description: 'Test Description',
      date: '2024-12-01T18:00:00',
      location: 'Test Location',
      maxAttendees: 50
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Event creation successful:', eventResponse.data);
    
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAuth();
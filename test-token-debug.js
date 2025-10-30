const axios = require('axios');

const API_URL = 'http://localhost:5000';

async function testTokenFlow() {
  try {
    console.log('🔐 Testing complete token flow...\n');
    
    // Step 1: Register
    console.log('1. Registering user...');
    const registerResponse = await axios.post(`${API_URL}/api/auth/register`, {
      name: 'Debug User',
      email: 'debug@test.com',
      password: 'password123',
      role: 'organizer'
    });
    
    const { token, user } = registerResponse.data;
    console.log('✅ Registration successful');
    console.log('   User:', user);
    console.log('   Token length:', token.length);
    console.log('   Token starts with:', token.substring(0, 20) + '...');
    
    // Step 2: Test token immediately
    console.log('\n2. Testing token with event creation...');
    const eventResponse = await axios.post(`${API_URL}/api/events`, {
      title: 'Debug Event',
      description: 'Testing token',
      date: '2024-12-01T18:00:00',
      location: 'Debug Location',
      maxAttendees: 50
    }, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Event creation successful:', eventResponse.data);
    
  } catch (error) {
    console.error('❌ Error details:');
    console.error('   Status:', error.response?.status);
    console.error('   Message:', error.response?.data?.message);
    console.error('   Headers sent:', error.config?.headers);
  }
}

testTokenFlow();
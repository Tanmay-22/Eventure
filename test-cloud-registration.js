const axios = require('axios');

const API_URL = 'https://2dimvo4v1g.execute-api.us-east-1.amazonaws.com/prod';

async function testCloudRegistration() {
  try {
    console.log('🌐 Testing cloud registration...');
    
    const response = await axios.post(`${API_URL}/api/auth/register`, {
      name: 'Cloud Test User',
      email: 'cloudtest@example.com',
      password: 'password123',
      role: 'organizer'
    });
    
    console.log('✅ Registration successful:', response.data);
    
  } catch (error) {
    console.error('❌ Registration failed:');
    console.error('Status:', error.response?.status);
    console.error('Message:', error.response?.data?.message);
    console.error('Full error:', error.response?.data);
  }
}

testCloudRegistration();
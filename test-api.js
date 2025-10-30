const axios = require('axios');

const API_URL = 'https://2dimvo4v1g.execute-api.us-east-1.amazonaws.com/prod';

async function testRegistration() {
  try {
    console.log('Testing registration...');
    const response = await axios.post(`${API_URL}/api/auth/register`, {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
      role: 'student'
    });
    console.log('Registration successful:', response.data);
  } catch (error) {
    console.error('Registration failed:', error.response?.data || error.message);
  }
}

testRegistration();
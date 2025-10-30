const axios = require('axios');

async function testSimple() {
  try {
    console.log('Testing backend server...');
    
    // Test if server is running
    const healthCheck = await axios.get('http://localhost:5000/api/events');
    console.log('✅ Server is running, events response:', healthCheck.status);
    
    // Test registration
    const registerResponse = await axios.post('http://localhost:5000/api/auth/register', {
      name: 'Simple Test',
      email: 'simple@test.com', 
      password: 'password123',
      role: 'organizer'
    });
    
    console.log('✅ Registration response:', registerResponse.data);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('🚨 Backend server is not running!');
      console.log('Start it with: cd backend && npm run dev');
    }
  }
}

testSimple();
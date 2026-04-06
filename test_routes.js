const axios = require('axios');

async function test() {
  try {
    // We need a token. Let's try to login or just hit the health check first.
    console.log('Testing health check...');
    const health = await axios.get('http://localhost:3000/api/health');
    console.log('Health:', health.data);

    // To test protected routes, we'd need a token. 
    // But we can at least check if the route returns 401 instead of 404.
    console.log('Testing /api/config/codes-iso (should be 401 if exists, 404 if not)...');
    try {
      await axios.get('http://localhost:3000/api/config/codes-iso');
    } catch (e) {
      console.log('Status for /codes-iso:', e.response?.status);
    }

    console.log('Testing /api/config/calendriers-types (should be 401 if exists, 404 if not)...');
    try {
      await axios.get('http://localhost:3000/api/config/calendriers-types');
    } catch (e) {
      console.log('Status for /calendriers-types:', e.response?.status);
    }
  } catch (err) {
    console.error('Error during test:', err.message);
  }
}

test();

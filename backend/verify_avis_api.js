const axios = require('axios');

async function verifyApi() {
  const baseUrl = 'http://localhost:3000/api';
  
  console.log('--- Avis API Manual Verification ---');

  // 1. Login to get token
  console.log('Logging in...');
  const loginResp = await axios.post(`${baseUrl}/auth/login`, {
    email: 'admin@nanomanager.com',
    password: 'admin123'
  });
  const token = loginResp.data.token;
  const headers = { Authorization: `Bearer ${token}` };

  // 2. Create Avis
  console.log('Creating Avis...');
  const createResp = await axios.post(`${baseUrl}/avis`, {
    evenement_id: 1,
    date_generation: '2026-03-16',
    contenu_json: { values: [1, 2], references: [1], articles: [1] },
    calendrier: {
      calendrier_type_id: 1,
      date_reference_j: '2026-03-20',
      etapes: [
        { etape_type_id: 1, date_calculee: '2026-03-20', is_locked: false },
        { etape_type_id: 2, date_calculee: '2026-03-25', is_locked: false }
      ]
    }
  }, { headers });
  
  const avis = createResp.data;
  console.log(`Created Avis: ${avis.numero} (ID: ${avis.id}, Version: ${avis.version})`);

  // 3. Update Status
  console.log('Updating Avis status to valide...');
  const updateResp = await axios.put(`${baseUrl}/avis/${avis.id}`, {
    statut: 'valide'
  }, { headers });
  console.log(`Updated Avis: ${updateResp.data.numero}, Status: ${updateResp.data.statut}, Version: ${updateResp.data.version}`);

  // 4. Cleanup
  console.log('Deleting test Avis...');
  await axios.delete(`${baseUrl}/avis/${avis.id}`, { headers });
  console.log('Avis deleted.');

  console.log('--- Verification Successful ---');
}

verifyApi().catch(err => {
  console.error('Verification failed:', err.response?.data || err.message);
  process.exit(1);
});

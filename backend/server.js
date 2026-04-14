const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Neno Manager API is running' });
});

console.log('Registering routes...');
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/evenements', require('./src/routes/evenementRoutes'));
app.use('/api/config', require('./src/routes/configRoutes'));
app.use('/api/avis', require('./src/routes/avisRoutes'));
app.use('/api/annonces', require('./src/routes/annonceRoutes'));
app.use('/api/destinataires', require('./src/routes/destinataireRoutes'));
console.log('Route /api/destinataires registered');
app.use('/api/listes-diffusion', require('./src/routes/listeDiffusionRoutes'));
console.log('Route /api/listes-diffusion registered');
app.use('/api/dashboard', require('./src/routes/dashboardRoutes'));
console.log('Route /api/dashboard registered');

// Catch-all 404
app.use((req, res, next) => {
  console.log(`404 at ${req.method} ${req.url}`);
  res.status(404).json({ message: `Route ${req.method} ${req.url} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR:', err);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const alertEngine = require('./src/services/alertEngine');
// alertEngine.start();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
 

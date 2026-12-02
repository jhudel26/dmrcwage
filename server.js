require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const wagesHandler = require('./api/wages');
const checkUpdatesHandler = require('./api/check-updates');
const rateMovementsHandler = require('./api/rate-movements');
const healthHandler = require('./api/health');
const authLoginHandler = require('./api/auth-login');
const syncHandler = require('./api/sync');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '15mb' }));

// Unified routes backed by the exact same handlers used in Vercel serverless functions
app.get('/api/wages', wagesHandler);
app.get('/api/check-updates', checkUpdatesHandler);
app.get('/api/rate-movements', rateMovementsHandler);
app.get('/api/health', healthHandler);
app.post('/api/auth/login', authLoginHandler);
app.all('/api/sync', syncHandler);

// Serve built frontend in local production mode (npm start)
const distDir = path.join(__dirname, 'frontend', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api\/).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.listen(PORT, () => {
  console.log(`DMRC Wage Monitoring API running on port ${PORT}`);
});

module.exports = app;

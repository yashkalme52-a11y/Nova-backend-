const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb } = require('./server/db');

const authRouter = require('./server/routes/auth');
const shoppingRouter = require('./server/routes/shopping');
const thingsRouter = require('./server/routes/things');
const remindersRouter = require('./server/routes/reminders');
const searchRouter = require('./server/routes/search');
const settingsRouter = require('./server/routes/settings');
const familyRouter = require('./server/routes/family');
const premiumRouter = require('./server/routes/premium');
const suggestionsRouter = require('./server/routes/suggestions');
const assistantRouter = require('./server/routes/assistant');
const legalRouter = require('./server/routes/legal');
const analyticsRouter = require('./server/routes/analytics');
const { rateLimiter } = require('./server/middleware/rateLimit');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

// Apply rate limiting on sensitive API paths
app.use('/api/auth', rateLimiter({ windowMs: 15 * 60 * 1000, max: 50 }));
app.use('/api/assistant', rateLimiter({ windowMs: 5 * 60 * 1000, max: 30 }));

// REST API Routes
app.use('/api/auth', authRouter);
app.use('/api/shopping', shoppingRouter);
app.use('/api/things', thingsRouter);
app.use('/api/reminders', remindersRouter);
app.use('/api/search', searchRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/family', familyRouter);
app.use('/api/premium', premiumRouter);
app.use('/api/suggestions', suggestionsRouter);
app.use('/api/assistant', assistantRouter);
app.use('/api/legal', legalRouter);
app.use('/api/analytics', analyticsRouter);

// Serve static frontend build assets from dist
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// Fallback to ORUVIA SPA index.html for all non-API GET requests
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

const PORT = process.env.PORT || 3000;

initDb().then(() => {
  if (require.main === module) {
    app.listen(PORT, () => {
      console.log(`ORUVIA application server running on port ${PORT}!`);
    });
  }
}).catch(err => {
  console.error('Failed to initialize database:', err);
});

module.exports = { app };

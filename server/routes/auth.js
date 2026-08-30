const express = require('express');
const bcrypt = require('bcryptjs');
const https = require('https');
const { run, get, all } = require('../db');
const { authMiddleware, generateToken } = require('../middleware/auth');
const { rateLimiter } = require('../middleware/rateLimit');

const router = express.Router();
const authRateLimiter = rateLimiter({ windowMs: 15 * 60 * 1000, max: 50 });

function generateId() {
  return 'usr_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

function getTrialInfo(user) {
  const isPremium = user.is_premium === 1;
  const createdAt = new Date(user.created_at || Date.now());
  const now = new Date();
  const diffMs = now - createdAt;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const trialDaysRemaining = Math.max(0, 10 - diffDays);
  const isTrialActive = trialDaysRemaining > 0;
  return {
    is_premium: isPremium,
    is_trial_active: isTrialActive,
    trial_days_remaining: trialDaysRemaining,
    has_access: isPremium || isTrialActive
  };
}

/**
  Verifies a Google OAuth ID Token against Google's tokeninfo API.
 */
function verifyGoogleIdToken(idToken) {
  return new Promise((resolve, reject) => {
    if (!idToken || typeof idToken !== 'string') {
      return reject(new Error('Missing or invalid idToken format.'));
    }

    const url = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`;
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode === 200 && parsed.email) {
            resolve({
              email: parsed.email.toLowerCase().trim(),
              name: parsed.name || parsed.given_name || parsed.email.split('@')[0],
              sub: parsed.sub
            });
          } else {
            reject(new Error(parsed.error_description || 'Invalid Google ID token.'));
          }
        } catch (err) {
          reject(new Error('Failed to parse Google verification response.'));
        }
      });
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// POST /api/auth/register
router.post('/register', authRateLimiter, async (req, res) => {
  try {
    const { email, password, name } = req.body;
    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name are required.' });
    }

    const existingUser = await get(`SELECT id FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const userId = generateId();
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();

    await run(
      `INSERT INTO users (id, email, password, name, is_premium, family_group_id, created_at) VALUES (?, ?, ?, ?, 0, NULL, ?)`,
      [userId, email.toLowerCase().trim(), hashedPassword, name.trim(), createdAt]
    );

    await run(
      `INSERT INTO settings (user_id, language, theme, currency, time_format, timezone, first_day_of_week) VALUES (?, 'en', 'dark', 'USD', '12h', 'UTC', 'monday')`,
      [userId]
    );

    const token = generateToken(userId);
    const userObj = { id: userId, email: email.toLowerCase().trim(), name: name.trim(), is_premium: 0, family_group_id: null, created_at: createdAt };
    const trialInfo = getTrialInfo(userObj);
    const user = { ...userObj, ...trialInfo };
    const settings = { language: 'en', theme: 'dark', currency: 'USD', time_format: '12h', timezone: 'UTC', first_day_of_week: 'monday', voice_alerts: 1, notification_sound: 1, voice_language: 'en-US', voice_speed: 1.0 };

    res.status(201).json({ token, user, settings });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Failed to register account.' });
  }
});

// POST /api/auth/login
router.post('/login', authRateLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await get(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user.id);
    const settings = await get(`SELECT * FROM settings WHERE user_id = ?`, [user.id]) || {
      language: 'en', theme: 'dark', currency: 'USD', time_format: '12h', timezone: 'UTC', first_day_of_week: 'monday', voice_alerts: 1, notification_sound: 1, voice_language: 'en-US', voice_speed: 1.0
    };

    const trialInfo = getTrialInfo(user);
    const userObj = { id: user.id, email: user.email, name: user.name, is_premium: user.is_premium, family_group_id: user.family_group_id, created_at: user.created_at, ...trialInfo };

    res.json({ token, user: userObj, settings });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Failed to log in.' });
  }
});

// POST /api/auth/google
router.post('/google', authRateLimiter, async (req, res) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(400).json({ error: 'Cryptographic Google idToken is required for Google Sign-In.' });
    }

    let payload;
    try {
      payload = await verifyGoogleIdToken(idToken);
    } catch (verr) {
      return res.status(401).json({ error: 'Google ID token verification failed: ' + verr.message });
    }

    const { email, name, sub } = payload;

    let user = await get(`SELECT * FROM users WHERE email = ?`, [email]);
    if (!user) {
      const userId = generateId();
      const hashedPassword = await bcrypt.hash(sub || 'google_sub_secret_' + Date.now(), 10);
      const createdAt = new Date().toISOString();

      await run(
        `INSERT INTO users (id, email, password, name, is_premium, family_group_id, created_at) VALUES (?, ?, ?, ?, 0, NULL, ?)`,
        [userId, email, hashedPassword, name, createdAt]
      );

      await run(
        `INSERT INTO settings (user_id, language, theme, currency, time_format, timezone, first_day_of_week) VALUES (?, 'en', 'dark', 'USD', '12h', 'UTC', 'monday')`,
        [userId]
      );

      user = { id: userId, email, name, is_premium: 0, family_group_id: null, created_at: createdAt };
    }

    const token = generateToken(user.id);
    const settings = await get(`SELECT * FROM settings WHERE user_id = ?`, [user.id]) || {
      language: 'en', theme: 'dark', currency: 'USD', time_format: '12h', timezone: 'UTC', first_day_of_week: 'monday', voice_alerts: 1, notification_sound: 1, voice_language: 'en-US', voice_speed: 1.0
    };

    const trialInfo = getTrialInfo(user);
    const userObj = { id: user.id, email: user.email, name: user.name, is_premium: user.is_premium, family_group_id: user.family_group_id, created_at: user.created_at, ...trialInfo };

    res.json({ token, user: userObj, settings });
  } catch (err) {
    console.error('Google auth error:', err);
    res.status(500).json({ error: 'Google authentication failed.' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const dbUser = await get(`SELECT * FROM users WHERE id = ?`, [req.user.id]);
    const settings = await get(`SELECT * FROM settings WHERE user_id = ?`, [req.user.id]) || {
      language: 'en', theme: 'dark', currency: 'USD', time_format: '12h', timezone: 'UTC', first_day_of_week: 'monday', voice_alerts: 1, notification_sound: 1, voice_language: 'en-US', voice_speed: 1.0
    };

    const trialInfo = dbUser ? getTrialInfo(dbUser) : { is_premium: false, is_trial_active: false, trial_days_remaining: 0, has_access: false };
    const userObj = { ...req.user, created_at: dbUser ? dbUser.created_at : null, ...trialInfo };

    res.json({ user: userObj, settings });
  } catch (err) {
    console.error('Fetch me error:', err);
    res.status(500).json({ error: 'Failed to fetch user details.' });
  }
});

// DELETE /api/auth/delete
router.delete('/delete', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    await run(`DELETE FROM shopping_items WHERE user_id = ?`, [userId]);
    await run(`DELETE FROM things WHERE user_id = ?`, [userId]);
    await run(`DELETE FROM reminders WHERE user_id = ?`, [userId]);
    await run(`DELETE FROM settings WHERE user_id = ?`, [userId]);
    await run(`DELETE FROM family_members WHERE user_id = ?`, [userId]);
    await run(`DELETE FROM users WHERE id = ?`, [userId]);

    res.json({ message: 'Account deleted successfully.' });
  } catch (err) {
    console.error('Delete account error:', err);
    res.status(500).json({ error: 'Failed to delete account.' });
  }
});

// GET /api/auth/export
router.get('/export', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const settings = await get(`SELECT * FROM settings WHERE user_id = ?`, [userId]);
    const shopping = await all(`SELECT * FROM shopping_items WHERE user_id = ?`, [userId]);
    const things = await all(`SELECT * FROM things WHERE user_id = ?`, [userId]);
    const reminders = await all(`SELECT * FROM reminders WHERE user_id = ?`, [userId]);

    const exportData = {
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        is_premium: req.user.is_premium
      },
      settings,
      shopping,
      things,
      reminders,
      exported_at: new Date().toISOString()
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="oruvia_data_${userId}.json"`);
    res.json(exportData);
  } catch (err) {
    console.error('Export error:', err);
    res.status(500).json({ error: 'Failed to export user data.' });
  }
});

module.exports = router;

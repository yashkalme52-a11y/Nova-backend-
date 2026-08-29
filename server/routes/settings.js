const express = require('express');
const { run, get } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/settings
router.get('/', authMiddleware, async (req, res) => {
  try {
    let settings = await get(`SELECT * FROM settings WHERE user_id = ?`, [req.user.id]);
    if (!settings) {
      await run(
        `INSERT INTO settings (user_id, language, theme, currency, time_format, timezone, first_day_of_week) VALUES (?, 'en', 'dark', 'USD', '12h', 'UTC', 'monday')`,
        [req.user.id]
      );
      settings = { user_id: req.user.id, language: 'en', theme: 'dark', currency: 'USD', time_format: '12h', timezone: 'UTC', first_day_of_week: 'monday' };
    }
    res.json({ settings });
  } catch (err) {
    console.error('Fetch settings error:', err);
    res.status(500).json({ error: 'Failed to fetch settings.' });
  }
});

// PUT /api/settings
router.put('/', authMiddleware, async (req, res) => {
  try {
    const { language, theme, currency, time_format, timezone, first_day_of_week } = req.body;
    const userId = req.user.id;

    const existing = await get(`SELECT * FROM settings WHERE user_id = ?`, [userId]);
    if (!existing) {
      await run(
        `INSERT INTO settings (user_id, language, theme, currency, time_format, timezone, first_day_of_week) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [userId, language || 'en', theme || 'dark', currency || 'USD', time_format || '12h', timezone || 'UTC', first_day_of_week || 'monday']
      );
    } else {
      await run(
        `UPDATE settings SET language = ?, theme = ?, currency = ?, time_format = ?, timezone = ?, first_day_of_week = ? WHERE user_id = ?`,
        [
          language || existing.language,
          theme || existing.theme,
          currency || existing.currency,
          time_format || existing.time_format,
          timezone || existing.timezone,
          first_day_of_week || existing.first_day_of_week,
          userId
        ]
      );
    }

    const updated = await get(`SELECT * FROM settings WHERE user_id = ?`, [userId]);
    res.json({ settings: updated });
  } catch (err) {
    console.error('Update settings error:', err);
    res.status(500).json({ error: 'Failed to update settings.' });
  }
});

module.exports = router;

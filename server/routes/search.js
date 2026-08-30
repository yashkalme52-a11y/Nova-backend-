const express = require('express');
const { all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/search?q=
router.get('/', authMiddleware, async (req, res) => {
  try {
    const q = req.query.q ? req.query.q.trim() : '';
    if (!q) {
      return res.json({ results: [] });
    }

    const userId = req.user.id;
    const searchTerm = `%${q}%`;

    const shopping = await all(
      `SELECT id, title, category as sub, quantity as detail, purchased as status, 'shopping' as source, created_at FROM shopping_items
       WHERE user_id = ? AND (title LIKE ? OR category LIKE ?)`,
      [userId, searchTerm, searchTerm]
    );

    const things = await all(
      `SELECT id, title, location as sub, notes as detail, photo_url, 'things' as source, created_at FROM things
       WHERE user_id = ? AND (title LIKE ? OR location LIKE ? OR notes LIKE ?)`,
      [userId, searchTerm, searchTerm, searchTerm]
    );

    const reminders = await all(
      `SELECT id, title, date as sub, time as detail, completed as status, priority, 'reminders' as source, created_at FROM reminders
       WHERE user_id = ? AND (title LIKE ? OR date LIKE ?)`,
      [userId, searchTerm, searchTerm]
    );

    const results = [...shopping, ...things, ...reminders].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json({ results, query: q });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Failed to perform search.' });
  }
});

module.exports = router;

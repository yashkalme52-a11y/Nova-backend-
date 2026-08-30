const express = require('express');
const { run } = require('../db');

const router = express.Router();

function generateId(prefix) {
  return prefix + '_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// POST /api/analytics/event
// Privacy Rule: Event names must be static strings (e.g., 'reminder_created'). Private text content is strictly prohibited.
router.post('/event', async (req, res) => {
  try {
    const { event_name } = req.body;
    if (!event_name || typeof event_name !== 'string') {
      return res.status(400).json({ error: 'Valid event_name is required.' });
    }

    const eventId = generateId('evt');
    const userId = req.user ? req.user.id : null;
    const now = new Date().toISOString();

    await run(
      `INSERT INTO analytics_events (id, user_id, event_name, timestamp) VALUES (?, ?, ?, ?)`,
      [eventId, userId, event_name.trim().toLowerCase(), now]
    );

    res.json({ success: true });
  } catch (err) {
    console.error('Analytics event error:', err);
    res.status(500).json({ error: 'Failed to record event.' });
  }
});

module.exports = router;

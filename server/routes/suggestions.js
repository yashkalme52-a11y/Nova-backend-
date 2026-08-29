const express = require('express');
const { all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/suggestions
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const todayStr = new Date().toISOString().split('T')[0];

    const dueReminders = await all(
      `SELECT title, date, time FROM reminders WHERE user_id = ? AND completed = 0 AND date <= ? ORDER BY date ASC, time ASC LIMIT 3`,
      [userId, todayStr]
    );

    const pendingShopping = await all(
      `SELECT title, category FROM shopping_items WHERE user_id = ? AND purchased = 0 ORDER BY created_at DESC LIMIT 3`,
      [userId]
    );

    const suggestions = [];

    if (dueReminders.length > 0) {
      suggestions.push({
        type: 'reminder',
        title: 'Upcoming / Due Reminders',
        description: `You have ${dueReminders.length} reminder(s) due soon, including "${dueReminders[0].title}".`,
        actionLabel: 'View Reminders',
        targetTab: 'reminders'
      });
    }

    if (pendingShopping.length > 0) {
      suggestions.push({
        type: 'shopping',
        title: 'Shopping Checklist',
        description: `Remember to grab ${pendingShopping[0].title}${pendingShopping.length > 1 ? ` and ${pendingShopping.length - 1} other item(s)` : ''}.`,
        actionLabel: 'View List',
        targetTab: 'shopping'
      });
    }

    suggestions.push({
      type: 'tip',
      title: 'Smart Location Tip',
      description: 'Save spare keys, passport, and warranties in "My Things" so you never lose track of them.',
      actionLabel: 'Add Thing',
      targetTab: 'things'
    });

    res.json({ suggestions });
  } catch (err) {
    console.error('Fetch suggestions error:', err);
    res.status(500).json({ error: 'Failed to fetch suggestions.' });
  }
});

module.exports = router;

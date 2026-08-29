const express = require('express');
const { run, get, all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateId(prefix) {
  return prefix + '_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// POST /api/assistant/chat
router.post('/chat', authMiddleware, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    const text = message.trim().toLowerCase();
    const userId = req.user.id;
    const now = new Date();

    // Intent 1: Create Reminder
    // e.g. "Remind me to call mom tomorrow at 8 PM", "Pizza in 5 minutes", "remind me pizza 5 mins"
    if (text.includes('remind') || text.includes('reminder') || text.includes('bata dena') || text.includes('yaad')) {
      let title = 'Reminder';
      let dateStr = now.toISOString().split('T')[0];
      let timeStr = '09:00';

      // Check relative minutes e.g. "5 minutes", "10 mins"
      const minMatch = text.match(/(\d+)\s*(minutes|minute|mins|min)/i);
      if (minMatch) {
        const mins = parseInt(minMatch[1], 10);
        const remTime = new Date(now.getTime() + mins * 60000);
        dateStr = remTime.toISOString().split('T')[0];
        timeStr = remTime.toTimeString().substring(0, 5);

        // Extract title
        let rawTitle = message
          .replace(/remind me to/gi, '')
          .replace(/remind me about/gi, '')
          .replace(/remind me/gi, '')
          .replace(/bata dena/gi, '')
          .replace(/in \d+\s*(minutes|minute|mins|min)/gi, '')
          .replace(/\d+\s*(minutes|minute|mins|min)/gi, '')
          .trim();
        if (rawTitle) title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
      } else if (text.includes('tomorrow') || text.includes('kal')) {
        const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
        dateStr = tomorrow.toISOString().split('T')[0];
        let rawTitle = message
          .replace(/remind me to/gi, '')
          .replace(/remind me/gi, '')
          .replace(/tomorrow/gi, '')
          .replace(/kal/gi, '')
          .trim();
        if (rawTitle) title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
      } else {
        let rawTitle = message
          .replace(/remind me to/gi, '')
          .replace(/remind me/gi, '')
          .replace(/create reminder/gi, '')
          .trim();
        if (rawTitle) title = rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);
      }

      const remId = generateId('rem');
      const createdAt = now.toISOString();

      await run(
        `INSERT INTO reminders (id, user_id, title, date, time, completed, snoozed_until, recurring, priority, is_shared, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 0, NULL, 'none', 'normal', 0, ?, ?)`,
        [remId, userId, title, dateStr, timeStr, createdAt, createdAt]
      );

      return res.json({
        reply: `Got it! I created a reminder for "${title}" scheduled for ${dateStr} at ${timeStr}.`,
        action: 'CREATED_REMINDER',
        data: { id: remId, title, date: dateStr, time: timeStr }
      });
    }

    // Intent 2: Create Shopping Item
    // e.g. "Add milk and bread to shopping", "Buy apples"
    if (text.includes('shopping') || text.includes('buy') || text.includes('khareedna') || text.includes('add milk')) {
      let rawItems = message
        .replace(/add /gi, '')
        .replace(/to shopping list/gi, '')
        .replace(/to shopping/gi, '')
        .replace(/buy /gi, '')
        .trim();

      if (!rawItems) rawItems = 'Milk';
      const itemsList = rawItems.split(/and|,/).map(s => s.trim()).filter(Boolean);

      const createdItems = [];
      for (const itemTitle of itemsList) {
        const itemId = generateId('shp');
        const formattedTitle = itemTitle.charAt(0).toUpperCase() + itemTitle.slice(1);
        const createdAt = now.toISOString();

        await run(
          `INSERT INTO shopping_items (id, user_id, title, quantity, category, purchased, is_shared, created_at, updated_at)
           VALUES (?, ?, ?, '1', 'Groceries', 0, 0, ?, ?)`,
          [itemId, userId, formattedTitle, createdAt, createdAt]
        );
        createdItems.push(formattedTitle);
      }

      return res.json({
        reply: `Added ${createdItems.join(', ')} to your shopping list.`,
        action: 'CREATED_SHOPPING',
        data: { items: createdItems }
      });
    }

    // Intent 3: Save Location / Thing
    // e.g. "Passport is in bedroom drawer", "Spare keys in kitchen cabinet"
    if (text.includes('is in') || text.includes('kept in') || text.includes('location') || text.includes('rakha hai')) {
      let itemTitle = 'Item';
      let location = 'Home';

      if (text.includes('is in')) {
        const parts = message.split(/is in/i);
        itemTitle = parts[0].trim();
        location = parts[1].trim();
      } else if (text.includes('rakha hai')) {
        const parts = message.split(/rakha hai/i);
        itemTitle = parts[0].trim();
        location = 'Saved location';
      }

      const thingId = generateId('thg');
      const createdAt = now.toISOString();

      await run(
        `INSERT INTO things (id, user_id, title, location, notes, photo_url, is_shared, created_at, updated_at)
         VALUES (?, ?, ?, ?, '', NULL, 0, ?, ?)`,
        [thingId, userId, itemTitle, location, createdAt, createdAt]
      );

      return res.json({
        reply: `Saved! I noted that "${itemTitle}" is kept in "${location}".`,
        action: 'CREATED_THING',
        data: { id: thingId, title: itemTitle, location }
      });
    }

    // Intent 4: Query Reminders
    if (text.includes('show reminders') || text.includes('my reminders') || text.includes('what reminders')) {
      const todayStr = now.toISOString().split('T')[0];
      const reminders = await all(
        `SELECT * FROM reminders WHERE user_id = ? AND completed = 0 ORDER BY date ASC, time ASC LIMIT 5`,
        [userId]
      );

      if (!reminders || reminders.length === 0) {
        return res.json({
          reply: `You have no pending reminders! You're all caught up.`,
          action: 'QUERY_REMINDERS',
          data: []
        });
      }

      const listStr = reminders.map(r => `• ${r.title} (${r.date} ${r.time})`).join('\n');
      return res.json({
        reply: `Here are your upcoming reminders:\n${listStr}`,
        action: 'QUERY_REMINDERS',
        data: reminders
      });
    }

    // Intent 5: Query Shopping
    if (text.includes('show shopping') || text.includes('what to buy') || text.includes('shopping list')) {
      const pending = await all(
        `SELECT * FROM shopping_items WHERE user_id = ? AND purchased = 0 ORDER BY created_at DESC LIMIT 5`,
        [userId]
      );

      if (!pending || pending.length === 0) {
        return res.json({
          reply: `Your shopping list is currently empty!`,
          action: 'QUERY_SHOPPING',
          data: []
        });
      }

      const listStr = pending.map(s => `• ${s.title} (Qty: ${s.quantity})`).join('\n');
      return res.json({
        reply: `Here is what you need to buy:\n${listStr}`,
        action: 'QUERY_SHOPPING',
        data: pending
      });
    }

    // Fallback response with guidance
    return res.json({
      reply: `I can help you create reminders, add shopping items, or save item locations! Try saying:\n• "Remind me to call mom tomorrow at 8 PM"\n• "Add milk and bread to shopping"\n• "Passport is in bedroom drawer"`,
      action: 'EXPLAIN_CAPABILITIES'
    });

  } catch (err) {
    console.error('Assistant chat error:', err);
    res.status(500).json({ error: 'Assistant failed to process message.' });
  }
});

module.exports = router;

const express = require('express');
const { run, get, all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateId() {
  return 'rmd_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

function getNextRecurringDate(currentDateStr, pattern) {
  const dateObj = new Date(currentDateStr);
  if (isNaN(dateObj.getTime())) return currentDateStr;

  if (pattern === 'daily') {
    dateObj.setDate(dateObj.getDate() + 1);
  } else if (pattern === 'weekly') {
    dateObj.setDate(dateObj.getDate() + 7);
  } else if (pattern === 'monthly') {
    dateObj.setMonth(dateObj.getMonth() + 1);
  }
  return dateObj.toISOString().split('T')[0];
}

// GET /api/reminders
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const familyGroupId = req.user.family_group_id;

    let reminders;
    if (familyGroupId) {
      reminders = await all(
        `SELECT r.*, u.name as added_by_name FROM reminders r
         JOIN users u ON r.user_id = u.id
         WHERE r.user_id = ? OR (r.is_shared = 1 AND u.family_group_id = ?)
         ORDER BY r.date ASC, r.time ASC`,
        [userId, familyGroupId]
      );
    } else {
      reminders = await all(
        `SELECT * FROM reminders WHERE user_id = ? ORDER BY date ASC, time ASC`,
        [userId]
      );
    }

    res.json({ reminders });
  } catch (err) {
    console.error('Fetch reminders error:', err);
    res.status(500).json({ error: 'Failed to fetch reminders.' });
  }
});

// POST /api/reminders
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, date, time, recurring, priority, is_shared } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Reminder title is required.' });
    }

    const id = generateId();
    const userId = req.user.id;
    const now = new Date().toISOString();
    const reminderDate = date || now.split('T')[0];
    const reminderTime = time || '09:00';
    const recurringRule = recurring || 'none';
    const reminderPriority = priority || 'normal';
    const shared = is_shared ? 1 : 0;

    await run(
      `INSERT INTO reminders (id, user_id, title, date, time, completed, snoozed_until, recurring, priority, is_shared, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, NULL, ?, ?, ?, ?, ?)`,
      [id, userId, title.trim(), reminderDate, reminderTime, recurringRule, reminderPriority, shared, now, now]
    );

    const newReminder = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    res.status(201).json({ reminder: newReminder });
  } catch (err) {
    console.error('Create reminder error:', err);
    res.status(500).json({ error: 'Failed to create reminder.' });
  }
});

// PUT /api/reminders/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, date, time, recurring, priority, is_shared } = req.body;

    const existing = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to edit this reminder.' });
    }

    const now = new Date().toISOString();
    await run(
      `UPDATE reminders SET title = ?, date = ?, time = ?, recurring = ?, priority = ?, is_shared = ?, updated_at = ? WHERE id = ?`,
      [
        title ? title.trim() : existing.title,
        date || existing.date,
        time || existing.time,
        recurring || existing.recurring,
        priority || existing.priority,
        is_shared !== undefined ? (is_shared ? 1 : 0) : existing.is_shared,
        now,
        id
      ]
    );

    const updated = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    res.json({ reminder: updated });
  } catch (err) {
    console.error('Update reminder error:', err);
    res.status(500).json({ error: 'Failed to update reminder.' });
  }
});

// PATCH /api/reminders/:id/complete
router.patch('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }

    const isCurrentlyCompleted = existing.completed === 1;
    const newCompleted = isCurrentlyCompleted ? 0 : 1;
    const now = new Date().toISOString();

    if (!isCurrentlyCompleted && existing.recurring && existing.recurring !== 'none') {
      const nextDate = getNextRecurringDate(existing.date, existing.recurring);
      await run(
        `UPDATE reminders SET completed = 0, date = ?, snoozed_until = NULL, updated_at = ? WHERE id = ?`,
        [nextDate, now, id]
      );
    } else {
      await run(
        `UPDATE reminders SET completed = ?, snoozed_until = NULL, updated_at = ? WHERE id = ?`,
        [newCompleted, now, id]
      );
    }

    const updated = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    res.json({ reminder: updated });
  } catch (err) {
    console.error('Complete reminder error:', err);
    res.status(500).json({ error: 'Failed to toggle reminder completion.' });
  }
});

// PATCH /api/reminders/:id/snooze
router.patch('/:id/snooze', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { minutes, until } = req.body;

    const existing = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }

    let snoozedUntil;
    if (until) {
      snoozedUntil = new Date(until).toISOString();
    } else if (minutes) {
      const targetTime = new Date(Date.now() + minutes * 60 * 1000);
      snoozedUntil = targetTime.toISOString();
    } else {
      snoozedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    }

    const now = new Date().toISOString();
    await run(`UPDATE reminders SET snoozed_until = ?, updated_at = ? WHERE id = ?`, [snoozedUntil, now, id]);

    const updated = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    res.json({ reminder: updated });
  } catch (err) {
    console.error('Snooze reminder error:', err);
    res.status(500).json({ error: 'Failed to snooze reminder.' });
  }
});

// DELETE /api/reminders/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get(`SELECT * FROM reminders WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Reminder not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this reminder.' });
    }

    await run(`DELETE FROM reminders WHERE id = ?`, [id]);
    res.json({ message: 'Reminder deleted successfully.', id });
  } catch (err) {
    console.error('Delete reminder error:', err);
    res.status(500).json({ error: 'Failed to delete reminder.' });
  }
});

module.exports = router;

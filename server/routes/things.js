const express = require('express');
const { run, get, all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateId() {
  return 'thg_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// GET /api/things
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const familyGroupId = req.user.family_group_id;

    let things;
    if (familyGroupId) {
      things = await all(
        `SELECT t.*, u.name as added_by_name FROM things t
         JOIN users u ON t.user_id = u.id
         WHERE t.user_id = ? OR (t.is_shared = 1 AND u.family_group_id = ?)
         ORDER BY t.created_at DESC`,
        [userId, familyGroupId]
      );
    } else {
      things = await all(
        `SELECT * FROM things WHERE user_id = ? ORDER BY created_at DESC`,
        [userId]
      );
    }

    res.json({ things });
  } catch (err) {
    console.error('Fetch things error:', err);
    res.status(500).json({ error: 'Failed to fetch stored items.' });
  }
});

// POST /api/things
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, location, notes, photo_url, is_shared } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Item name is required.' });
    }
    if (!location || !location.trim()) {
      return res.status(400).json({ error: 'Location is required.' });
    }

    const id = generateId();
    const userId = req.user.id;
    const now = new Date().toISOString();
    const shared = is_shared ? 1 : 0;

    await run(
      `INSERT INTO things (id, user_id, title, location, notes, photo_url, is_shared, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, userId, title.trim(), location.trim(), notes ? notes.trim() : '', photo_url || null, shared, now, now]
    );

    const newThing = await get(`SELECT * FROM things WHERE id = ?`, [id]);
    res.status(201).json({ thing: newThing });
  } catch (err) {
    console.error('Create thing error:', err);
    res.status(500).json({ error: 'Failed to save item location.' });
  }
});

// PUT /api/things/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, location, notes, photo_url, is_shared } = req.body;

    const existing = await get(`SELECT * FROM things WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to edit this item.' });
    }

    const now = new Date().toISOString();
    await run(
      `UPDATE things SET title = ?, location = ?, notes = ?, photo_url = ?, is_shared = ?, updated_at = ? WHERE id = ?`,
      [
        title ? title.trim() : existing.title,
        location ? location.trim() : existing.location,
        notes !== undefined ? notes.trim() : existing.notes,
        photo_url !== undefined ? photo_url : existing.photo_url,
        is_shared !== undefined ? (is_shared ? 1 : 0) : existing.is_shared,
        now,
        id
      ]
    );

    const updated = await get(`SELECT * FROM things WHERE id = ?`, [id]);
    res.json({ thing: updated });
  } catch (err) {
    console.error('Update thing error:', err);
    res.status(500).json({ error: 'Failed to update item.' });
  }
});

// DELETE /api/things/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get(`SELECT * FROM things WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Item not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this item.' });
    }

    await run(`DELETE FROM things WHERE id = ?`, [id]);
    res.json({ message: 'Item deleted successfully.', id });
  } catch (err) {
    console.error('Delete thing error:', err);
    res.status(500).json({ error: 'Failed to delete item.' });
  }
});

module.exports = router;

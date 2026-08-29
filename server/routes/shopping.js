const express = require('express');
const { run, get, all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateId() {
  return 'shp_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// GET /api/shopping
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const familyGroupId = req.user.family_group_id;

    let items;
    if (familyGroupId) {
      items = await all(
        `SELECT s.*, u.name as added_by_name FROM shopping_items s
         JOIN users u ON s.user_id = u.id
         WHERE s.user_id = ? OR (s.is_shared = 1 AND u.family_group_id = ?)
         ORDER BY s.created_at DESC`,
        [userId, familyGroupId]
      );
    } else {
      items = await all(
        `SELECT * FROM shopping_items WHERE user_id = ? ORDER BY created_at DESC`,
        [userId]
      );
    }

    res.json({ items });
  } catch (err) {
    console.error('Fetch shopping error:', err);
    res.status(500).json({ error: 'Failed to fetch shopping items.' });
  }
});

// POST /api/shopping
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, quantity, category, is_shared } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ error: 'Item title is required.' });
    }

    const id = generateId();
    const userId = req.user.id;
    const now = new Date().toISOString();
    const validCategory = category || 'Groceries';
    const validQuantity = quantity ? String(quantity).trim() : '1';
    const shared = is_shared ? 1 : 0;

    await run(
      `INSERT INTO shopping_items (id, user_id, title, quantity, category, purchased, is_shared, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?)`,
      [id, userId, title.trim(), validQuantity, validCategory, shared, now, now]
    );

    const newItem = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    res.status(201).json({ item: newItem });
  } catch (err) {
    console.error('Create shopping error:', err);
    res.status(500).json({ error: 'Failed to add shopping item.' });
  }
});

// PUT /api/shopping/:id
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, quantity, category, is_shared } = req.body;

    const existing = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Shopping item not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to edit this item.' });
    }

    const now = new Date().toISOString();
    await run(
      `UPDATE shopping_items SET title = ?, quantity = ?, category = ?, is_shared = ?, updated_at = ? WHERE id = ?`,
      [
        title ? title.trim() : existing.title,
        quantity ? String(quantity).trim() : existing.quantity,
        category || existing.category,
        is_shared !== undefined ? (is_shared ? 1 : 0) : existing.is_shared,
        now,
        id
      ]
    );

    const updated = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    res.json({ item: updated });
  } catch (err) {
    console.error('Update shopping error:', err);
    res.status(500).json({ error: 'Failed to update shopping item.' });
  }
});

// PATCH /api/shopping/:id/toggle
router.patch('/:id/toggle', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Shopping item not found.' });
    }

    const newPurchased = existing.purchased === 1 ? 0 : 1;
    const now = new Date().toISOString();

    await run(`UPDATE shopping_items SET purchased = ?, updated_at = ? WHERE id = ?`, [newPurchased, now, id]);

    const updated = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    res.json({ item: updated });
  } catch (err) {
    console.error('Toggle shopping error:', err);
    res.status(500).json({ error: 'Failed to update purchase status.' });
  }
});

// DELETE /api/shopping/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await get(`SELECT * FROM shopping_items WHERE id = ?`, [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Shopping item not found.' });
    }
    if (existing.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to delete this item.' });
    }

    await run(`DELETE FROM shopping_items WHERE id = ?`, [id]);
    res.json({ message: 'Item deleted successfully.', id });
  } catch (err) {
    console.error('Delete shopping error:', err);
    res.status(500).json({ error: 'Failed to delete shopping item.' });
  }
});

// POST /api/shopping/clear-purchased
router.post('/clear-purchased', authMiddleware, async (req, res) => {
  try {
    await run(`DELETE FROM shopping_items WHERE user_id = ? AND purchased = 1`, [req.user.id]);
    res.json({ message: 'Purchased items cleared.' });
  } catch (err) {
    console.error('Clear purchased error:', err);
    res.status(500).json({ error: 'Failed to clear purchased items.' });
  }
});

module.exports = router;

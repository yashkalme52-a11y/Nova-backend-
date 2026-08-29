const express = require('express');
const { run, get } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// GET /api/premium/status
router.get('/status', authMiddleware, async (req, res) => {
  try {
    const user = await get(`SELECT id, is_premium FROM users WHERE id = ?`, [req.user.id]);
    res.json({
      is_premium: user ? user.is_premium === 1 : false,
      tier: user && user.is_premium === 1 ? 'Lifetime Premium' : 'Free Tier',
      price: '$29.99',
      billing_type: 'ONE-TIME PURCHASE'
    });
  } catch (err) {
    console.error('Fetch premium status error:', err);
    res.status(500).json({ error: 'Failed to fetch premium status.' });
  }
});

// POST /api/premium/checkout
router.post('/checkout', authMiddleware, async (req, res) => {
  try {
    await run(`UPDATE users SET is_premium = 1 WHERE id = ?`, [req.user.id]);
    const updatedUser = await get(`SELECT id, email, name, is_premium FROM users WHERE id = ?`, [req.user.id]);

    res.json({
      success: true,
      message: 'ORUVIA Premium Lifetime Access unlocked successfully!',
      user: updatedUser
    });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Failed to complete premium purchase.' });
  }
});

// POST /api/premium/verify
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const user = await get(`SELECT id, is_premium FROM users WHERE id = ?`, [req.user.id]);
    res.json({
      is_premium: user ? user.is_premium === 1 : false,
      restored: user ? user.is_premium === 1 : false
    });
  } catch (err) {
    console.error('Restore error:', err);
    res.status(500).json({ error: 'Failed to verify entitlement.' });
  }
});

module.exports = router;

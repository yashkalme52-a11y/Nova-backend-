const express = require('express');
const { run, get, all } = require('../db');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

function generateInviteCode() {
  return 'ORU-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

function generateId(prefix) {
  return prefix + '_' + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
}

// GET /api/family/group
router.get('/group', authMiddleware, async (req, res) => {
  try {
    const groupId = req.user.family_group_id;
    if (!groupId) {
      return res.json({ group: null, members: [] });
    }

    const group = await get(`SELECT * FROM family_groups WHERE id = ?`, [groupId]);
    if (!group) {
      return res.json({ group: null, members: [] });
    }

    const members = await all(
      `SELECT fm.id, fm.role, fm.joined_at, u.id as user_id, u.name, u.email FROM family_members fm
       JOIN users u ON fm.user_id = u.id WHERE fm.group_id = ?`,
      [groupId]
    );

    res.json({ group, members });
  } catch (err) {
    console.error('Fetch family error:', err);
    res.status(500).json({ error: 'Failed to fetch family group.' });
  }
});

// POST /api/family/group/create
router.post('/group/create', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Family group name is required.' });
    }

    if (req.user.family_group_id) {
      return res.status(400).json({ error: 'You are already in a family group.' });
    }

    const groupId = generateId('fam');
    const memberId = generateId('mem');
    const inviteCode = generateInviteCode();
    const now = new Date().toISOString();

    await run(
      `INSERT INTO family_groups (id, name, invite_code, created_by, created_at) VALUES (?, ?, ?, ?, ?)`,
      [groupId, name.trim(), inviteCode, req.user.id, now]
    );

    await run(
      `INSERT INTO family_members (id, group_id, user_id, role, joined_at) VALUES (?, ?, ?, 'owner', ?)`,
      [memberId, groupId, req.user.id, now]
    );

    await run(`UPDATE users SET family_group_id = ? WHERE id = ?`, [groupId, req.user.id]);

    const group = await get(`SELECT * FROM family_groups WHERE id = ?`, [groupId]);
    res.status(201).json({ group, inviteCode });
  } catch (err) {
    console.error('Create family error:', err);
    res.status(500).json({ error: 'Failed to create family group.' });
  }
});

// POST /api/family/group/join
router.post('/group/join', authMiddleware, async (req, res) => {
  try {
    const { invite_code } = req.body;
    if (!invite_code || !invite_code.trim()) {
      return res.status(400).json({ error: 'Invite code is required.' });
    }

    if (req.user.family_group_id) {
      return res.status(400).json({ error: 'You are already in a family group. Leave your current group first.' });
    }

    const group = await get(`SELECT * FROM family_groups WHERE invite_code = ?`, [invite_code.trim().toUpperCase()]);
    if (!group) {
      return res.status(404).json({ error: 'Invalid invite code. Family group not found.' });
    }

    const memberId = generateId('mem');
    const now = new Date().toISOString();

    await run(
      `INSERT INTO family_members (id, group_id, user_id, role, joined_at) VALUES (?, ?, ?, 'member', ?)`,
      [memberId, group.id, req.user.id, now]
    );

    await run(`UPDATE users SET family_group_id = ? WHERE id = ?`, [group.id, req.user.id]);

    res.json({ message: 'Successfully joined family group!', group });
  } catch (err) {
    console.error('Join family error:', err);
    res.status(500).json({ error: 'Failed to join family group.' });
  }
});

// POST /api/family/group/leave
router.post('/group/leave', authMiddleware, async (req, res) => {
  try {
    const groupId = req.user.family_group_id;
    if (!groupId) {
      return res.status(400).json({ error: 'You are not currently in a family group.' });
    }

    await run(`DELETE FROM family_members WHERE group_id = ? AND user_id = ?`, [groupId, req.user.id]);
    await run(`UPDATE users SET family_group_id = NULL WHERE id = ?`, [req.user.id]);

    res.json({ message: 'Successfully left family group.' });
  } catch (err) {
    console.error('Leave family error:', err);
    res.status(500).json({ error: 'Failed to leave family group.' });
  }
});

module.exports = router;

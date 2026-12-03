const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, email, phone, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim();
    const phone = String(req.body.phone || '').trim();

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    if (name.length > 100) {
      return res.status(400).json({ error: 'Name is too long' });
    }
    if (!emailPattern.test(email) || email.length > 150) {
      return res.status(400).json({ error: 'Enter a valid email' });
    }
    if (phone.length > 20) {
      return res.status(400).json({ error: 'Phone is too long' });
    }

    const [taken] = await db.query(
      'SELECT id FROM users WHERE email = ? AND id <> ?',
      [email, req.userId]
    );
    if (taken.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    await db.query(
      'UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?',
      [name, email, phone || null, req.userId]
    );

    res.json({
      message: 'Profile updated',
      user: { id: req.userId, name, email, phone: phone || null }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const [rows] = await db.query('SELECT password_hash FROM users WHERE id = ?', [req.userId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const match = await bcrypt.compare(currentPassword, rows[0].password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Current password is wrong' });
    }

    const hash = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.userId]);

    res.json({ message: 'Password changed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.put('/pin', async (req, res) => {
  try {
    const { currentPin, newPin } = req.body;

    if (!/^\d{4,6}$/.test(String(newPin || ''))) {
      return res.status(400).json({ error: 'PIN must be 4 to 6 digits' });
    }

    const [rows] = await db.query('SELECT pin_hash FROM users WHERE id = ?', [req.userId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (rows[0].pin_hash) {
      if (!currentPin) {
        return res.status(400).json({ error: 'Current PIN is required' });
      }
      const match = await bcrypt.compare(String(currentPin), rows[0].pin_hash);
      if (!match) {
        return res.status(401).json({ error: 'Current PIN is wrong' });
      }
    }

    const hash = await bcrypt.hash(String(newPin), 10);
    await db.query('UPDATE users SET pin_hash = ? WHERE id = ?', [hash, req.userId]);

    res.json({ message: 'PIN changed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
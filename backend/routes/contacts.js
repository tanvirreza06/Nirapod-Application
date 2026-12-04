const crypto = require('crypto');
const express = require('express');
const db = require('../db');
const requireAuth = require('../middleware/auth');
const { inviteLink } = require('../telegramBot');

const router = express.Router();

router.use(requireAuth);

function newCode() {
  return crypto.randomBytes(12).toString('hex');
}

router.post('/', async (req, res) => {
  try {
    const { name, phone, email, telegram_id, telegram_invite } = req.body;

    if (!name || (!phone && !email && !telegram_id && !telegram_invite)) {
      return res.status(400).json({
        error: 'Name and at least one of phone, email, telegram_id or a Telegram invite are required'
      });
    }

    const [count] = await db.query(
      'SELECT COUNT(*) AS total FROM contacts WHERE user_id = ?',
      [req.userId]
    );
    if (count[0].total >= 5) {
      return res.status(400).json({ error: 'You can add up to 5 contacts' });
    }

    const code = telegram_invite && !telegram_id ? newCode() : null;

    const [result] = await db.query(
      'INSERT INTO contacts (user_id, name, phone, email, telegram_id, telegram_code) VALUES (?, ?, ?, ?, ?, ?)',
      [req.userId, name, phone || null, email || null, telegram_id || null, code]
    );

    res.status(201).json({
      message: 'Contact added',
      contactId: result.insertId,
      inviteLink: code ? inviteLink(code) : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, name, phone, email, telegram_id, telegram_code FROM contacts WHERE user_id = ?',
      [req.userId]
    );

    res.json(
      rows.map((r) => ({
        id: r.id,
        name: r.name,
        phone: r.phone,
        email: r.email,
        telegram_id: r.telegram_id,
        telegram_pending: !r.telegram_id && !!r.telegram_code,
        invite_link: r.telegram_code ? inviteLink(r.telegram_code) : null
      }))
    );
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/:id/invite', async (req, res) => {
  try {
    const code = newCode();
    const [result] = await db.query(
      'UPDATE contacts SET telegram_code = ? WHERE id = ? AND user_id = ?',
      [code, req.params.id, req.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ inviteLink: inviteLink(code) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query(
      'DELETE FROM contacts WHERE id = ? AND user_id = ?',
      [req.params.id, req.userId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found' });
    }
    res.json({ message: 'Contact deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
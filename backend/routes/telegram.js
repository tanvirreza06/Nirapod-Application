const express = require('express');
const db = require('../db');
const { sendTelegramMessage } = require('../telegramBot');

const router = express.Router();

router.post('/webhook', async (req, res) => {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || req.get('X-Telegram-Bot-Api-Secret-Token') !== secret) {
    return res.sendStatus(401);
  }

  try {
    const message = req.body && req.body.message;
    const text = message && message.text;
    const chatId = message && message.chat && message.chat.id;

    if (!text || !chatId || !text.startsWith('/start')) {
      return res.sendStatus(200);
    }

    const match = text.match(/^\/start(?:@\w+)?\s+([A-Za-z0-9_-]{8,64})$/);
    if (!match) {
      await sendTelegramMessage(
        chatId,
        "Hi, this is the Nirapod alert bot. To get someone's alerts, open the invite link she sent you and press Start."
      );
      return res.sendStatus(200);
    }

    const [rows] = await db.query(
      'SELECT c.id, u.name AS owner FROM contacts c JOIN users u ON u.id = c.user_id WHERE c.telegram_code = ?',
      [match[1]]
    );

    if (rows.length === 0) {
      await sendTelegramMessage(
        chatId,
        'This invite link is not valid any more. Ask her to send a new one from the Nirapod app.'
      );
      return res.sendStatus(200);
    }

    await db.query(
      'UPDATE contacts SET telegram_id = ?, telegram_code = NULL WHERE id = ?',
      [String(chatId), rows[0].id]
    );
    await sendTelegramMessage(
      chatId,
      `You are connected. If ${rows[0].owner} presses SOS in Nirapod, you will get her live location here.`
    );
    res.sendStatus(200);
  } catch (err) {
    console.error(err);
    res.sendStatus(200);
  }
});

module.exports = router;
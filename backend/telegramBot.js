function inviteLink(code) {
  const bot = process.env.TELEGRAM_BOT_USERNAME || 'nirapod_alert_tanvirreza_06_bot';
  return `https://t.me/${bot}?start=${code}`;
}

async function sendTelegramMessage(chatId, text) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, error: 'TELEGRAM_BOT_TOKEN is missing' };

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
      signal: AbortSignal.timeout(10000)
    });
    return { ok: res.ok };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

module.exports = { inviteLink, sendTelegramMessage };
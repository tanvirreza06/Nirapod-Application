require('dotenv').config();

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  const base = process.argv[2];

  if (!token || !secret || !base) {
    console.log('Usage: node scripts/setTelegramWebhook.js https://your-api.onrender.com');
    console.log('It needs TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET in backend/.env');
    process.exit(1);
  }

  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      url: `${base}/api/telegram/webhook`,
      secret_token: secret,
      allowed_updates: ['message']
    })
  });

  console.log(await res.json());
}

main();
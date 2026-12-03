async function sendEmail(to, subject, text) {
  const apiKey = process.env.BREVO_API_KEY
  const from = process.env.EMAIL_FROM

  if (!apiKey || !from) {
    return { ok: false, error: 'BREVO_API_KEY or EMAIL_FROM is missing' }
  }

  const recipients = (Array.isArray(to) ? to : [to])
    .filter(Boolean)
    .map((email) => ({ email }))

  if (recipients.length === 0) {
    return { ok: false, error: 'No recipient email' }
  }

  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'content-type': 'application/json',
        accept: 'application/json'
      },
      body: JSON.stringify({
        sender: { name: 'Nirapod Alert', email: from },
        to: recipients,
        subject,
        textContent: text
      }),
      signal: AbortSignal.timeout(10000)
    })

    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      return { ok: false, error: data.message || `Brevo error ${res.status}` }
    }

    return { ok: true }
  } catch (err) {
    return { ok: false, error: err.message }
  }
}

module.exports = { sendEmail }
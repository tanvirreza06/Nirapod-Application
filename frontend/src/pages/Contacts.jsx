import { useEffect, useState } from 'react'
import '../appui.css'

const API = '/api/contacts'

function Contacts() {
  const [contacts, setContacts] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [telegramId, setTelegramId] = useState('')
  const [invite, setInvite] = useState(false)
  const [invitePanel, setInvitePanel] = useState(null)
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  async function loadContacts() {
    try {
      const res = await fetch(API, { headers: authHeader })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not load contacts')
        return
      }

      setContacts(data)
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  useEffect(() => {
    loadContacts()
  }, [])

  useEffect(() => {
    if (!contacts.some((c) => c.telegram_pending)) return
    const t = setInterval(loadContacts, 5000)
    return () => clearInterval(t)
  }, [contacts])

  async function addContact(e) {
    e.preventDefault()
    setMessage('')
    setInvitePanel(null)

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({
          name,
          phone,
          email,
          telegram_id: invite ? '' : telegramId,
          telegram_invite: invite
        })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not add contact')
        return
      }

      if (data.inviteLink) {
        setInvitePanel({ name, link: data.inviteLink })
      }

      setName('')
      setPhone('')
      setEmail('')
      setTelegramId('')
      setInvite(false)
      setMessage(data.message)
      loadContacts()
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  async function createInvite(c) {
    setMessage('')

    try {
      const res = await fetch(`${API}/${c.id}/invite`, {
        method: 'POST',
        headers: authHeader
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not create invite')
        return
      }

      setInvitePanel({ name: c.name, link: data.inviteLink })
      loadContacts()
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  async function deleteContact(id) {
    try {
      const res = await fetch(`${API}/${id}`, {
        method: 'DELETE',
        headers: authHeader
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not delete contact')
        return
      }

      setMessage(data.message)
      loadContacts()
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  function copyLink(link) {
    navigator.clipboard?.writeText(link)
    setMessage('Link copied')
  }

  function shareLink(link) {
    navigator
      .share({
        title: 'Nirapod alert invite',
        text: 'Open this link and press Start, so you get my safety alerts from Nirapod:',
        url: link
      })
      .catch(() => {})
  }

  return (
    <div className="ui-page">
      <div className="ui-wrap wide">
        <h2 className="ui-title">Trusted contacts</h2>
        <p className="ui-sub">Add up to 5 people who will get your SOS link.</p>

        <form onSubmit={addContact} className="ui-panel">
          <input
            className="ui-field"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            className="ui-field"
            placeholder="Phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <input
            className="ui-field"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="ui-check">
            <input type="checkbox" checked={invite} onChange={(e) => setInvite(e.target.checked)} />
            <span>Invite this person on Telegram with a link. No ID needed.</span>
          </label>

          <input
            className="ui-field"
            placeholder="Telegram ID (optional)"
            value={telegramId}
            disabled={invite}
            onChange={(e) => setTelegramId(e.target.value)}
          />

          <details className="ui-help">
            <summary>Or add a Telegram ID by hand</summary>
            <ol>
              <li>
                Ask your contact to open the Nirapod bot and press Start:{' '}
                <a href="https://t.me/nirapod_alert_tanvirreza_06_bot" target="_blank" rel="noreferrer">
                  @nirapod_alert_tanvirreza_06_bot
                </a>
              </li>
              <li>
                Ask them to open <b>@userinfobot</b> in Telegram and press Start. It replies with their
                numeric ID.
              </li>
              <li>Type that number in the Telegram ID box above.</li>
            </ol>
            <p>A contact with an email gets alerts by email and does not need Telegram.</p>
          </details>

          <button type="submit" className="ui-btn ui-btn-red">Add contact</button>
        </form>

        {invitePanel && (
          <div className="ui-invite" role="status">
            <b>Send this link to {invitePanel.name}</b>
            <p>
              When they open it in Telegram and press Start, they are connected to your alerts. This
              page updates by itself.
            </p>
            <p className="ui-link">{invitePanel.link}</p>
            <div className="ui-invite-actions">
              <button type="button" className="ui-btn ui-btn-ghost ui-btn-sm" onClick={() => copyLink(invitePanel.link)}>
                Copy link
              </button>
              {typeof navigator.share === 'function' && (
                <button type="button" className="ui-btn ui-btn-red ui-btn-sm" onClick={() => shareLink(invitePanel.link)}>
                  Share
                </button>
              )}
            </div>
          </div>
        )}

        {message && <p className="ui-msg" role="status">{message}</p>}

        <h3 className="ui-h3">
          Your contacts <span>{contacts.length}/5</span>
        </h3>
        {contacts.length === 0 && <p className="ui-empty">No contacts yet. Add someone you trust above.</p>}
        <div className="ui-list">
          {contacts.map((c) => (
            <div key={c.id} className="ui-contact">
              <div className="ui-avatar">{(c.name || '?').charAt(0).toUpperCase()}</div>
              <div className="ui-contact-info">
                <b>{c.name}</b>
                <span>{[c.phone, c.email].filter(Boolean).join(' | ')}</span>
                {c.telegram_pending && <span className="ui-badge wait">Waiting for them to press Start</span>}
                {!c.telegram_pending && c.telegram_id && <span className="ui-badge ok">Telegram ID saved</span>}
              </div>
              <div className="ui-contact-btns">
                {c.telegram_pending && (
                  <button onClick={() => copyLink(c.invite_link)} className="ui-mini">Copy link</button>
                )}
                {!c.telegram_pending && !c.telegram_id && (
                  <button onClick={() => createInvite(c)} className="ui-mini">Invite on Telegram</button>
                )}
                <button onClick={() => deleteContact(c.id)} className="ui-del">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Contacts
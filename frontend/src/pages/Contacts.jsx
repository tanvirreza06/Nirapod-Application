import { useEffect, useState } from 'react'
import '../appui.css'

const API = '/api/contacts'

function Contacts() {
  const [contacts, setContacts] = useState([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [telegramId, setTelegramId] = useState('')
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

  async function addContact(e) {
    e.preventDefault()
    setMessage('')

    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({
          name,
          phone,
          email,
          telegram_id: telegramId
        })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not add contact')
        return
      }

      setName('')
      setPhone('')
      setEmail('')
      setTelegramId('')
      setMessage(data.message)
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
          <input
            className="ui-field"
            placeholder="Telegram ID (optional)"
            value={telegramId}
            onChange={(e) => setTelegramId(e.target.value)}
          />
                    <details className="ui-help">
            <summary>How do I add a Telegram contact?</summary>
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
                <span>{[c.phone, c.email, c.telegram_id].filter(Boolean).join(' | ')}</span>
              </div>
              <button onClick={() => deleteContact(c.id)} className="ui-del">Delete</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Contacts
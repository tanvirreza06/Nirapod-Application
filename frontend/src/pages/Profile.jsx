import { useEffect, useState } from 'react'
import '../appui.css'

const API = '/api/profile'

function Profile() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [profileMsg, setProfileMsg] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordMsg, setPasswordMsg] = useState('')

  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')

  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(API, { headers: authHeader })
        const data = await res.json()

        if (!res.ok) {
          setProfileMsg(data.error || 'Could not load profile')
          return
        }

        setName(data.name || '')
        setEmail(data.email || '')
        setPhone(data.phone || '')
      } catch (err) {
        setProfileMsg('Cannot reach server')
      }
    }
    load()
  }, [])

  async function send(path, body) {
    const res = await fetch(`${API}${path}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...authHeader },
      body: JSON.stringify(body)
    })
    const data = await res.json()
    return { ok: res.ok, data }
  }

  async function saveProfile(e) {
    e.preventDefault()
    setProfileMsg('')

    try {
      const { ok, data } = await send('', { name, email, phone })
      setProfileMsg(ok ? data.message : data.error || 'Could not update profile')
    } catch (err) {
      setProfileMsg('Cannot reach server')
    }
  }

  async function changePassword(e) {
    e.preventDefault()
    setPasswordMsg('')

    try {
      const { ok, data } = await send('/password', { currentPassword, newPassword })
      setPasswordMsg(ok ? data.message : data.error || 'Could not change password')
      if (ok) {
        setCurrentPassword('')
        setNewPassword('')
      }
    } catch (err) {
      setPasswordMsg('Cannot reach server')
    }
  }

  async function changePin(e) {
    e.preventDefault()
    setPinMsg('')

    if (!/^\d{4,6}$/.test(newPin)) {
      setPinMsg('New PIN must be 4 to 6 digits')
      return
    }

    try {
      const { ok, data } = await send('/pin', { currentPin, newPin })
      setPinMsg(ok ? data.message : data.error || 'Could not change PIN')
      if (ok) {
        setCurrentPin('')
        setNewPin('')
      }
    } catch (err) {
      setPinMsg('Cannot reach server')
    }
  }

  return (
    <div className="ui-page">
      <div className="ui-wrap wide">
        <h2 className="ui-title">Your profile</h2>
        <p className="ui-sub">Keep your details up to date so your contacts can reach you.</p>

        <form onSubmit={saveProfile} className="ui-panel">
          <label className="ui-label" htmlFor="pf-name">Full name</label>
          <input id="pf-name" className="ui-field" value={name} onChange={(e) => setName(e.target.value)} />
          <label className="ui-label" htmlFor="pf-email">Email</label>
          <input id="pf-email" className="ui-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="ui-label" htmlFor="pf-phone">Phone</label>
          <input id="pf-phone" className="ui-field" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button type="submit" className="ui-btn ui-btn-red">Save changes</button>
          {profileMsg && <p className="ui-msg" role="status">{profileMsg}</p>}
        </form>

        <h3 className="ui-h3">Change password</h3>
        <form onSubmit={changePassword} className="ui-panel">
          <label className="ui-label" htmlFor="pf-cpw">Current password</label>
          <input id="pf-cpw" className="ui-field" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          <label className="ui-label" htmlFor="pf-npw">New password</label>
          <input id="pf-npw" className="ui-field" type="password" placeholder="At least 6 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <button type="submit" className="ui-btn ui-btn-ghost">Change password</button>
          {passwordMsg && <p className="ui-msg" role="status">{passwordMsg}</p>}
        </form>

        <h3 className="ui-h3">Change safety PIN</h3>
        <form onSubmit={changePin} className="ui-panel">
          <p className="ui-hint" style={{ marginTop: 0 }}>
            Your PIN stops an SOS and cancels a timer. Pick one that is easy for you and hard for others to guess.
          </p>
          <label className="ui-label" htmlFor="pf-cpin">Current PIN</label>
          <input id="pf-cpin" className="ui-field" type="password" inputMode="numeric" value={currentPin} onChange={(e) => setCurrentPin(e.target.value)} />
          <label className="ui-label" htmlFor="pf-npin">New PIN</label>
          <input id="pf-npin" className="ui-field" type="password" inputMode="numeric" placeholder="4 to 6 digits" value={newPin} onChange={(e) => setNewPin(e.target.value)} />
          <button type="submit" className="ui-btn ui-btn-ghost">Change PIN</button>
          {pinMsg && <p className="ui-msg" role="status">{pinMsg}</p>}
        </form>
      </div>
    </div>
  )
}

export default Profile
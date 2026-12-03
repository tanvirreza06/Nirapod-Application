import { useEffect, useState } from 'react'
import '../appui.css'

const API = '/api/timer'

function formatTime(s) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n) => String(n).padStart(2, '0')
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

function getLocation() {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({})
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve({}),
      { timeout: 8000 }
    )
  })
}

function Timer() {
  const [minutes, setMinutes] = useState(30)
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [pin, setPin] = useState('')
  const [message, setMessage] = useState('')

  const token = localStorage.getItem('token')
  const authHeader = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    async function loadActive() {
      try {
        const res = await fetch(`${API}/active`, { headers: authHeader })
        const data = await res.json()
        if (res.ok && data.active) {
          setSecondsLeft(data.secondsLeft)
        }
      } catch (err) {
        setMessage('Cannot reach server')
      }
    }
    loadActive()
  }, [])

  useEffect(() => {
    if (secondsLeft === null) return

    if (secondsLeft <= 0) {
      setSecondsLeft(null)
      setMessage('Time is up. Your contacts are being alerted.')
      return
    }

    const t = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(t)
  }, [secondsLeft])

  async function startTimer() {
    setMessage('')
    const mins = Number(minutes)

    if (!Number.isFinite(mins) || mins < 1 || mins > 720) {
      setMessage('Enter minutes between 1 and 720')
      return
    }

    setMessage('Getting your location...')
    const loc = await getLocation()

    try {
      const res = await fetch(`${API}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({ minutes: mins, ...loc })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not start timer')
        return
      }

      setSecondsLeft(data.secondsLeft)
      setMessage(
        loc.lat !== undefined
          ? 'Timer started. Your location is saved.'
          : 'Timer started. Location was not shared.'
      )
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  async function confirmSafe() {
    if (!pin) {
      setMessage('Enter your PIN')
      return
    }

    try {
      const res = await fetch(`${API}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader },
        body: JSON.stringify({ pin })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not confirm')
        setPin('')
        return
      }

      setSecondsLeft(null)
      setPin('')
      setMessage(data.message)
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

   return (
    <div className="ui-page">
      <div className="ui-wrap center">
        {secondsLeft === null ? (
          <div>
            <h2 className="ui-title">Safety timer</h2>
            <p className="ui-sub">
              Start it before a risky trip. If you do not confirm you are safe in time, your contacts get an alert.
            </p>

            <div className="ui-panel">
              <p className="ui-label">How long?</p>
              <div className="ui-presets">
                {[15, 30, 60, 120].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={'ui-chip' + (Number(minutes) === m ? ' on' : '')}
                    onClick={() => setMinutes(m)}
                  >
                    {m < 60 ? `${m} min` : `${m / 60} hr`}
                  </button>
                ))}
              </div>
              <label className="ui-min">
                <input
                  className="ui-field"
                  type="number"
                  min="1"
                  max="720"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value)}
                />
                <span>minutes (1 to 720)</span>
              </label>
              <button onClick={startTimer} className="ui-btn ui-btn-red">
                Start safety timer
              </button>
            </div>
          </div>
        ) : (
          <div>
            <span className="ui-live"><i /> Timer running</span>
            <h2 className="ui-title">Time left</h2>
            <div className="ui-clock">{formatTime(secondsLeft)}</div>

            <div className="ui-panel">
              <p className="ui-label">Your PIN</p>
              <input
                className="ui-field"
                type="password"
                inputMode="numeric"
                placeholder="Enter your PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
              <button onClick={confirmSafe} className="ui-btn ui-btn-green">
                I'm safe
              </button>
            </div>
          </div>
        )}

        {message && <p className="ui-msg" role="status">{message}</p>}
      </div>
    </div>
  )
}

export default Timer
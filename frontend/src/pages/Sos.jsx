import { useEffect, useRef, useState } from 'react'
import { startTracking, stopTracking } from '../tracking'
import { Capacitor, registerPlugin } from '@capacitor/core'
import '../appui.css'

const SHAKE_LIMIT = 25
const SHAKES_NEEDED = 3
const SHAKE_WINDOW_MS = 1500
const COUNTDOWN_SECONDS = 10
const isNative = Capacitor.isNativePlatform()
const NirapodShake = registerPlugin('NirapodShake')

function Sos() {
  const [eventId, setEventId] = useState(null)
  const [trackLink, setTrackLink] = useState('')
  const [message, setMessage] = useState('')
  const [pin, setPin] = useState('')
  const [shakeOn, setShakeOn] = useState(false)
  const [countdown, setCountdown] = useState(null)
  const [cancelPin, setCancelPin] = useState('')
  const [cancelMessage, setCancelMessage] = useState('')
  const shakeTimes = useRef([])

  function beginCountdown() {
    setCancelPin('')
    setCancelMessage('')
    setCountdown(COUNTDOWN_SECONDS)
  }

  useEffect(() => {
    if (!eventId) return

    startTracking(eventId, (error) => {
      if (error && error.code === 'NOT_AUTHORIZED') {
        setMessage('Location permission is needed. Allow it in the phone settings.')
      }
    })
  }, [eventId])

  useEffect(() => {
      if (!shakeOn || isNative || eventId || countdown !== null) return

    function onMotion(e) {
      const a = e.accelerationIncludingGravity
      if (!a) return

      const force = Math.sqrt((a.x || 0) ** 2 + (a.y || 0) ** 2 + (a.z || 0) ** 2)
      if (force < SHAKE_LIMIT) return

      const now = Date.now()
      const last = shakeTimes.current[shakeTimes.current.length - 1]
      if (last && now - last < 150) return

      shakeTimes.current = [
        ...shakeTimes.current.filter((t) => now - t < SHAKE_WINDOW_MS),
        now
      ]

      if (shakeTimes.current.length >= SHAKES_NEEDED) {
        shakeTimes.current = []
        beginCountdown()
      }
    }

    window.addEventListener('devicemotion', onMotion)
    return () => window.removeEventListener('devicemotion', onMotion)
  }, [shakeOn, eventId, countdown])


  useEffect(() => {
    if (!isNative) return
    NirapodShake.isRunning()
      .then((r) => setShakeOn(r.running))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isNative) return

    let alive = true
    let sub = null

    function onShake() {
      if (eventId) return
      setCancelPin('')
      setCancelMessage('')
      setCountdown((c) => (c === null ? COUNTDOWN_SECONDS : c))
    }

    async function check() {
      try {
        const r = await NirapodShake.consumePending()
        if (alive && r.pending) onShake()
      } catch {
        // plugin not available
      }
    }

    function onVisible() {
      if (!document.hidden) check()
    }

    check()
    NirapodShake.addListener('shake', check).then((h) => {
      if (alive) sub = h
      else h.remove()
    })
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      alive = false
      document.removeEventListener('visibilitychange', onVisible)
      if (sub) sub.remove()
    }
  }, [eventId])

  useEffect(() => {
    if (countdown === null) return

    if (countdown === 0) {
      setCountdown(null)
      startSos()
      return
    }

    if (navigator.vibrate) navigator.vibrate(200)
    const t = setTimeout(() => setCountdown(countdown - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  useEffect(() => {
    async function restoreActiveSos() {
      const token = localStorage.getItem('token')

      try {
        const res = await fetch('/api/sos/active', {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()

        if (res.ok && data.active) {
          setEventId(data.eventId)
          setTrackLink(`${window.location.origin}/track/${data.shareToken}`)
          setMessage('An SOS is still active. Enter your PIN to end it.')
        }
      } catch {
        setMessage('Cannot reach server')
      }
    }

    restoreActiveSos()
  }, [])

  async function enableShake() {
      if (isNative) {
      try {
        await NirapodShake.start()
        setShakeOn(true)
        setMessage('Shake protection is on. It keeps working when the screen is locked.')
      } catch {
        setMessage('Could not start shake protection')
      }
      return
    }
    if (typeof DeviceMotionEvent === 'undefined') {
      setMessage('This device has no motion sensor')
      return
    }

    if (typeof DeviceMotionEvent.requestPermission === 'function') {
      const result = await DeviceMotionEvent.requestPermission()
      if (result !== 'granted') {
        setMessage('Motion permission denied')
        return
      }
    }

    setShakeOn(true)
    setMessage('Shake protection is on. Keep this screen open.')
  }

   async function disableShake() {
    if (isNative) {
      try {
        await NirapodShake.stop()
      } catch {
        // already stopped
      }
    }
    setShakeOn(false)
  }

  async function cancelWithPin() {
    if (!cancelPin) {
      setCancelMessage('Enter your PIN')
      return
    }

    const token = localStorage.getItem('token')

    try {
      const res = await fetch('/api/sos/verify-pin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ pin: cancelPin })
      })
      const data = await res.json()

      if (!res.ok) {
        setCancelMessage(data.error || 'Wrong PIN')
        setCancelPin('')
        return
      }

      setCountdown(null)
      setCancelPin('')
      setCancelMessage('')
      setMessage('Alert cancelled')
    } catch {
      setCancelMessage('Cannot reach server')
    }
  }

  async function startSos() {
    setMessage('')
    const token = localStorage.getItem('token')

    try {
      const res = await fetch('/api/sos/start', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not start SOS')
        return
      }

      setEventId(data.eventId)
      setTrackLink(`${window.location.origin}/track/${data.shareToken}`)
      setMessage(data.message)
    } catch {
      setMessage('Cannot reach server')
    }
  }

  async function stopSos() {
    if (!pin) {
      setMessage('Enter your PIN')
      return
    }

    const token = localStorage.getItem('token')

    try {
      const res = await fetch(`/api/sos/${eventId}/stop`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ pin })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Could not stop SOS')
        return
      }

      await stopTracking()
      setEventId(null)
      setTrackLink('')
      setPin('')
      setMessage(data.message)
    } catch {
      setMessage('Cannot reach server')
    }
  }

    if (countdown !== null) {
    return (
      <div className="ui-page">
        <div className="ui-wrap center">
          <h2 className="ui-title">Shake detected</h2>
          <p className="ui-sub">SOS will start in</p>
          <div className="ui-count">{countdown}</div>
          <div className="ui-panel">
            <input
              className="ui-field"
              type="password"
              inputMode="numeric"
              placeholder="Enter PIN to cancel"
              value={cancelPin}
              onChange={(e) => setCancelPin(e.target.value)}
            />
            <button onClick={cancelWithPin} className="ui-btn ui-btn-red">
              Cancel with PIN
            </button>
            {cancelMessage && <p className="ui-msg" role="alert">{cancelMessage}</p>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="ui-page">
      <div className="ui-wrap center">
        {!eventId ? (
          <div>
            <h2 className="ui-title">Press if you need help</h2>
            <p className="ui-sub">Your contacts get your live location right away.</p>

            <button onClick={startSos} className="sos-btn" aria-label="Start SOS">
              SOS
            </button>

            <div className="ui-stack">
              {shakeOn ? (
                <button onClick={disableShake} className="ui-btn ui-btn-ghost">
                  Turn off shake protection
                </button>
              ) : (
                <button onClick={enableShake} className="ui-btn ui-btn-ghost">
                  Turn on shake protection
                </button>
              )}
              <button onClick={beginCountdown} className="ui-btn ui-btn-ghost">
                Test shake (for laptop testing)
              </button>
            </div>
          </div>
        ) : (
          <div>
            <span className="ui-live"><i /> SOS is active</span>
            <h2 className="ui-title">Your contacts can see you</h2>
            <p className="ui-sub">Location updates every 5 seconds.</p>

            <div className="ui-panel">
              <p className="ui-label">Tracking link</p>
              <p className="ui-link">{trackLink}</p>
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(trackLink)
                  setMessage('Link copied')
                }}
                className="ui-btn ui-btn-ghost ui-btn-sm"
                style={{ marginBottom: 18 }}
              >
                Copy link
              </button>

              <p className="ui-label">Your PIN</p>
              <input
                className="ui-field"
                type="password"
                inputMode="numeric"
                placeholder="Enter your PIN"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
              <button onClick={stopSos} className="ui-btn ui-btn-green">
                I'm safe
              </button>
            </div>
          </div>
        )}

        {message && <p className="ui-msg" role="status">{message}</p>}

        <div className="ui-call-wrap">
          <a href="tel:999" className="ui-btn ui-btn-call">Call 999</a>
        </div>
      </div>
    </div>
  )
}

export default Sos
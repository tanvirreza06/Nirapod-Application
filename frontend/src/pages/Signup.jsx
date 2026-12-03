import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import '../auth.css'

function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [pin, setPin] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!/^\d{4,6}$/.test(pin)) {
      setMessage('PIN must be 4 to 6 digits')
      return
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, pin })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Signup failed')
        return
      }

      navigate('/login')
    } catch (err) {
      setMessage('Cannot reach server')
    }
  }

  return (
    <div className="auth">
      <div className="auth-theme"><ThemeToggle /></div>
      <div className="auth-box">
        <Link to="/" className="auth-brand">
          <Logo /> Nirapod
        </Link>
        <div className="auth-card">
          <h2>Create your account</h2>
          <p className="auth-sub">It takes about two minutes. You can add contacts after you log in.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label htmlFor="phone">Phone</label>
            <input
              id="phone"
              placeholder="01XXXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Choose a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <label htmlFor="pin">Safety PIN</label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              placeholder="4 to 6 digits"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
            />
            <p className="auth-hint">You need this PIN to stop an alert or cancel a timer. Do not share it.</p>
            <button type="submit" className="auth-btn">Create account</button>
          </form>
          {message && <p className="auth-msg" role="alert">{message}</p>}
          <p className="auth-foot">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
        <Link to="/" className="auth-back">Back to home</Link>
      </div>
    </div>
  )
}

export default Signup
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import '../auth.css'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()

      if (!res.ok) {
        setMessage(data.error || 'Login failed')
        return
      }

      localStorage.setItem('token', data.token)
      navigate('/sos')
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
          <h2>Welcome back</h2>
          <p className="auth-sub">Log in to your safety dashboard.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit" className="auth-btn">Log in</button>
          </form>
          {message && <p className="auth-msg" role="alert">{message}</p>}
          <p className="auth-foot">
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </div>
        <Link to="/" className="auth-back">Back to home</Link>
      </div>
    </div>
  )
}

export default Login
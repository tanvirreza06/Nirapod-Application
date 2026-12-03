import { NavLink, Link, useNavigate } from 'react-router-dom'
import Logo from './Logo'
import ThemeToggle from './ThemeToggle'
import '../navbar.css'

function Navbar() {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('token')
    navigate('/login')
  }

  const cls = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '')

  return (
    <nav className="nav">
      <Link to="/sos" className="nav-brand" aria-label="Nirapod">
        <Logo size={30} /> <span>Nirapod</span>
      </Link>
      <NavLink to="/sos" className={cls}>SOS</NavLink>
      <NavLink to="/timer" className={cls}>Timer</NavLink>
      <NavLink to="/contacts" className={cls}>Contacts</NavLink>
      <NavLink to="/profile" className={cls}>Profile</NavLink>
      <button onClick={logout} className="nav-out">Log out</button>
      <ThemeToggle className="nav-theme" />
    </nav>
  )
}

export default Navbar
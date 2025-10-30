import React from 'react'
import { Link } from 'react-router-dom'

function Navbar({ user, logout }) {
  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/events" className="logo">Eventure</Link>
          <div className="nav-links">
            <Link to="/events" className="nav-link">🎪 Events</Link>
            {user.role !== 'student' && (
              <Link to="/create-event" className="nav-link">➕ Create Event</Link>
            )}
            <Link to="/my-events" className="nav-link">🎫 My Events</Link>
            <span style={{ color: '#cccccc', fontSize: '0.9rem' }}>
              👋 {user.name}
            </span>
            <button onClick={logout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
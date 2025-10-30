import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Events from './pages/Events'
import CreateEvent from './pages/CreateEvent'
import MyEvents from './pages/MyEvents'
import Navbar from './components/Navbar'

function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')
    if (token && userData) {
      setUser(JSON.parse(userData))
    }
  }, [])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <Router>
      <div>
        {user && <Navbar user={user} logout={logout} />}
        <Routes>
          <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to="/events" />} />
          <Route path="/register" element={!user ? <Register setUser={setUser} /> : <Navigate to="/events" />} />
          <Route path="/events" element={user ? <Events /> : <Navigate to="/login" />} />
          <Route path="/create-event" element={user?.role !== 'student' ? <CreateEvent /> : <Navigate to="/events" />} />
          <Route path="/my-events" element={user ? <MyEvents /> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to={user ? "/events" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
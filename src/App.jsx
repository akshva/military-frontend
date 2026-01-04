import { BrowserRouter as Router, Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Dashboard from './pages/Dashboard'
import Purchases from './pages/Purchases'
import Transfers from './pages/Transfers'
import Assignments from './pages/Assignments'
import Login from './pages/Login'

function NavBar({ user, logout }) {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container-fluid">
        <Link className="navbar-brand fw-bold" to="/dashboard">🏭 Military Assets</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`} to="/dashboard">Dashboard</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/purchases') ? 'active' : ''}`} to="/purchases">Purchases</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/transfers') ? 'active' : ''}`} to="/transfers">Transfers</Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActive('/assignments') ? 'active' : ''}`} to="/assignments">Assignments</Link>
            </li>
          </ul>
          <div className="navbar-nav ms-auto">
            <span className="nav-link text-white">{user.username} ({user.role})</span>
            <button className="btn btn-outline-light ms-2" onClick={logout}>Logout</button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(null)

  useEffect(() => {
    if (token) {
      const userData = localStorage.getItem('user')
      setUser(userData ? JSON.parse(userData) : null)
    }
  }, [token])

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  return (
    <Router>
      <div className="min-vh-100 bg-light">
        {user && (
          <NavBar user={user} logout={logout} />
        )}
        
        <Routes>
          <Route path="/login" element={!token ? <Login setToken={setToken} setUser={setUser} /> : <Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/purchases" element={token ? <Purchases /> : <Navigate to="/login" />} />
          <Route path="/transfers" element={token ? <Transfers /> : <Navigate to="/login" />} />
          <Route path="/assignments" element={token ? <Assignments /> : <Navigate to="/login" />} />
          <Route path="/" element={<Navigate to={token ? "/dashboard" : "/login"} />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App

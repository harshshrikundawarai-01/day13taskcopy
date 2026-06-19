import { useContext, useState, useEffect } from 'react'
import AuthProvider, { AuthContext } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import InterviewProfile from './pages/InterviewProfile'

function AuthGate() {
  const { user, logout } = useContext(AuthContext)
  const [mode, setMode] = useState('register')
  const [view, setView] = useState('dashboard')

  useEffect(() => {
    if (!user) {
      setTimeout(() => setView('dashboard'), 0)
    }
  }, [user])

  if (!user) {
    return (
      <div className="app-container">
        <nav className="navbar">
          <div className="navbar-brand">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            InterviewAI
          </div>
          <div className="navbar-nav">
            <button className={`btn btn-ghost`} onClick={() => setMode('login')} style={{ fontWeight: mode === 'login' ? 700 : 500 }}>Login</button>
            <button className={`btn btn-ghost`} onClick={() => setMode('register')} style={{ fontWeight: mode === 'register' ? 700 : 500 }}>Register</button>
          </div>
        </nav>
        {mode === 'login' ? <Login /> : <Register />}
      </div>
    )
  }

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="navbar-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          InterviewAI
        </div>
        <div className="navbar-nav">
          {view === 'profile' && <button className="btn btn-ghost" onClick={() => setView('dashboard')}>Dashboard</button>}
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>
      </nav>

      {view === 'profile' ? (
        <InterviewProfile />
      ) : (
        <div className="main-content">
          <div className="glass-card text-center" style={{ marginTop: '4rem' }}>
            <h1>Welcome back, {user.name}</h1>
            <p className="subtitle">Ready to ace your next interview?</p>
            <div style={{ marginTop: '2rem' }}>
              <button className="btn btn-primary" onClick={() => setView('profile')} style={{ fontSize: '1.1rem', padding: '1rem 2rem' }}>
                Launch Interview Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  )
}

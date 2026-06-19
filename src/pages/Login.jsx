import { useContext, useState } from 'react'
import { AuthContext } from '../context/AuthContext'

export default function Login() {
  const { login } = useContext(AuthContext)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const onSubmit = (e) => {
    e.preventDefault()
    setError('')
    const res = login({ identifier: email, password })
    if (!res.ok) setError(res.message)
  }

  return (
    <div className="main-content">
      <div className="glass-card">
        <h1>Welcome Back</h1>
        <p className="subtitle">Sign in to continue to InterviewAI</p>
        
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary mt-4">Sign In</button>
        </form>
      </div>
    </div>
  )
}

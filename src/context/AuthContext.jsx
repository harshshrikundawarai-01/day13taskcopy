import { createContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)
export { AuthContext }



const USERS_KEY = 'demo_users_v1'
const SESSION_KEY = 'demo_session_v1'

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)

  useEffect(() => {
    const existing = readSession()
    if (existing?.id) {
      const users = readUsers()
      const found = users.find(u => u.id === existing.id)
      const sessionUser = found ? { ...existing, name: found.name } : existing
      // defer to avoid react-refresh / cascading-render warnings
      Promise.resolve().then(() => setUser(sessionUser))
    }
  }, [])


  const value = useMemo(() => {
    const login = ({ identifier, password }) => {
      const users = readUsers()
      const found = users.find(
        (u) => u.identifier.toLowerCase() === String(identifier).toLowerCase() && u.password === password
      )
      if (!found) {
        return { ok: false, message: 'Invalid email/username or password' }
      }

      const nextUser = { id: found.id, identifier: found.identifier, name: found.name }
      writeSession(nextUser)
      setUser(nextUser)
      return { ok: true }
    }

    const register = ({ name, identifier, password, mobile, address }) => {
      const users = readUsers()
      const exists = users.some((u) => u.identifier.toLowerCase() === String(identifier).toLowerCase())
      if (exists) {
        return { ok: false, message: 'User already exists. Try logging in.' }
      }

      const newUser = {
        id: crypto?.randomUUID ? crypto.randomUUID() : String(Date.now()),
        name,
        identifier: String(identifier),
        password,
        mobile,
        address,
      }

      const nextUsers = [...users, newUser]
      writeUsers(nextUsers)

      // Register only (no auto-login). Login after registering.
      return { ok: true }
    }



    const logout = () => {
      clearSession()
      setUser(null)
    }

    return {
      user,
      login,
      register,
      logout,
    }
  }, [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}


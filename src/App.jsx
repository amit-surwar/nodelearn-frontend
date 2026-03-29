import { useState, useEffect, useCallback } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const App = () => {
  const [health, setHealth] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })

  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/api/v1/health`)
      const data = await res.json()
      setHealth(data.success ? 'Connected' : 'Error')
    } catch {
      setHealth('Disconnected')
    }
  }, [])

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/api/v1/users`)
      const data = await res.json()
      if (data.success) {
        setUsers(data.data || [])
      }
    } catch {
      setError('Failed to fetch users')
    } finally {
      setLoading(false)
    }
  }, [])

  const createUser = useCallback(async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const res = await fetch(`${API_URL}/api/v1/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await res.json()
      if (data.success) {
        setFormData({ name: '', email: '', password: '' })
        await fetchUsers()
      } else {
        setError(data.error || 'Failed to create user')
      }
    } catch {
      setError('Failed to create user')
    }
  }, [formData, fetchUsers])

  useEffect(() => {
    checkHealth()
  }, [checkHealth])

  return (
    <div className="app">
      <header className="header">
        <h1>Nodelearn</h1>
        <p className="subtitle">React + Node.js API — Deployed with AWS Amplify</p>
      </header>

      <section className="card health-card">
        <h2>API Health Check</h2>
        <div className="health-status">
          <span className={`dot ${health === 'Connected' ? 'green' : health === 'Disconnected' ? 'red' : 'yellow'}`} />
          <span>{health || 'Checking...'}</span>
        </div>
        <p className="api-url">API: {API_URL}</p>
        <button onClick={checkHealth}>Refresh</button>
      </section>

      <section className="card">
        <h2>Create User</h2>
        <form onSubmit={createUser}>
          <input
            type="text"
            placeholder="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password (min 8 chars)"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            minLength={8}
          />
          <button type="submit">Create User</button>
        </form>
      </section>

      <section className="card">
        <div className="card-header">
          <h2>Users</h2>
          <button onClick={fetchUsers} disabled={loading}>
            {loading ? 'Loading...' : 'Fetch Users'}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        {users.length > 0 ? (
          <ul className="user-list">
            {users.map((user) => (
              <li key={user.id || user._id}>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">No users yet. Create one above or click "Fetch Users".</p>
        )}
      </section>

      <footer className="footer">
        <p>Built for learning AWS DevOps — IAM, VPC, EC2, S3, Docker, ECS, CodePipeline, Amplify</p>
      </footer>
    </div>
  )
}

export { App }

import { useState } from 'react'

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleLogin() {
    if (username === 'student' && password === 'student123') {
      onLogin('student')
    } else if (username === 'admin' && password === 'admin123') {
      onLogin('admin')
    } else {
      setError('Wrong username or password')
    }
  }

  return (
    <div className="container" style={{ maxWidth: 400 }}>
      <div className="card">
        <h2>RideSync</h2>
        <p className="muted">College Bus Tracking System</p>
        <label>Username</label>
        <input
          className="input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <label>Password</label>
        <input
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="error">{error}</p>}
        <button className="btn" onClick={handleLogin}>Login</button>
      </div>
    </div>
  )
}
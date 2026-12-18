import { useState } from 'react';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleLogin(e) {
    e.preventDefault();

    if (username === 'student' && password === 'student123') {
      onLogin('student');
    } else if (username === 'admin' && password === 'admin123') {
      onLogin('admin');
    } else {
      setError('Wrong username or password');
    }
  }

  return (
    <div className="container" style={{ maxWidth: '420px', marginTop: '80px' }}>
      <div className="card">
        <h2 style={{ textAlign: 'center' }}>RideSync</h2>
        <p className="muted" style={{ textAlign: 'center' }}>
          College Bus Tracking System
        </p>
        <form onSubmit={handleLogin}>
          <label>Username</label>
          <input className="input" type="text" value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username" />
          <label>Password</label>
          <input className="input" type="password" value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password" />
          {error && <p className="error">{error}</p>}
          <button className="btn" type="submit" style={{ width: '100%' }}>
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

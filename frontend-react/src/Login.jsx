
import { useState } from 'react'

const students = [
  { username: 'haneen', password: 'haneen123', studentId: 101, name: 'Haneen' },
  { username: 'nowsiya', password: 'nowsiya123', studentId: 102, name: 'Nowsiya' },
  { username: 'aira', password: 'aira123', studentId: 103, name: 'Aira' },
  { username: 'zara', password: 'zara123', studentId: 104, name: 'Zara' },
  { username: 'riya', password: 'riya123', studentId: 105, name: 'Riya' },
  { username: 'sara', password: 'sara123', studentId: 106, name: 'Sara' },
  { username: 'alia', password: 'alia123', studentId: 107, name: 'Alia' },
  { username: 'mina', password: 'mina123', studentId: 108, name: 'Mina' },
  { username: 'hana', password: 'hana123', studentId: 109, name: 'Hana' },
  { username: 'anya', password: 'anya123', studentId: 110, name: 'Anya' }
]

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleLogin() {
    const student = students.find(
      (item) => item.username === username.trim().toLowerCase() &&
                item.password === password
    )

    if (student) {
      onLogin({
        role: 'student',
        studentId: student.studentId,
        name: student.name
      })
    } else if (username === 'admin' && password === 'admin123') {
      onLogin({ role: 'admin' })
    } else if (username === 'driver' && password === 'driver123') {
      onLogin({ role: 'driver' })
    } else {
      setError('Wrong username or password')
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      padding: '35px 18px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #e8f2ed, #e6f0f8)'
    }}>
      <div
        className="ridesync-login-layout"
        style={{
          width: '100%',
          maxWidth: '950px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          background: 'white',
          borderRadius: '24px',
          overflow: 'hidden',
          boxShadow: '0 18px 55px rgba(30, 65, 85, 0.15)'
        }}
      >
        <div style={{
          padding: '55px 38px',
          background: 'linear-gradient(145deg, #173b59, #347b78)',
          color: 'white',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          minHeight: '480px'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '18px' }}>🚌</div>
          <h1 style={{ fontSize: '38px', margin: '0 0 14px', color: 'white' }}>
            RideSync
          </h1>
          <h2 style={{ color: 'white', fontSize: '21px', lineHeight: 1.4 }}>
            Your Campus Journey, Connected.
          </h2>
          <p style={{ color: '#e0eeee', lineHeight: 1.8, fontSize: '15px' }}>
            A smarter way to stay connected with your college bus.
            Track your journey, check bus arrival times and stay updated.
          </p>
          <div style={{
            marginTop: '35px',
            padding: '15px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.12)',
            fontSize: '14px',
            lineHeight: 1.7
          }}>
            <strong>College Bus Tracking System</strong>
            <br />
            Safe • Simple • Connected
          </div>
        </div>

        <div style={{
          padding: '55px 38px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <p style={{
            color: '#347b78',
            fontWeight: 'bold',
            fontSize: '13px',
            letterSpacing: '2px'
          }}>
            WELCOME BACK
          </p>
          <h2 style={{ color: '#173b59', fontSize: '29px', margin: '8px 0' }}>
            Login to RideSync
          </h2>
          <p className="muted" style={{ marginBottom: '28px' }}>
            Enter your details to continue.
          </p>

          <label style={{ fontWeight: '600' }}>Username</label>
          <input
            className="input"
            placeholder="Enter username"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value)
              setError('')
            }}
          />

          <label style={{ fontWeight: '600' }}>Password</label>
          <input
            className="input"
            placeholder="Enter password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleLogin()
            }}
          />

          {error && (
            <p className="error" style={{ marginBottom: '15px' }}>{error}</p>
          )}

          <button
            className="btn"
            onClick={handleLogin}
            style={{ width: '100%', padding: '13px', marginTop: '8px', fontSize: '16px' }}
          >
            Login to Dashboard →
          </button>

          <p style={{
            textAlign: 'center',
            color: '#81909c',
            fontSize: '12px',
            marginTop: '30px'
          }}>
            © RideSync | College Transport System
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 700px) {
          .ridesync-login-layout {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  )
}

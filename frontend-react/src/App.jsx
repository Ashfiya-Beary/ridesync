
import { useState } from 'react'
import Navbar from './Navbar.jsx'
import Login from './Login.jsx'
import StudentPage from './StudentPage.jsx'
import AdminDashboard from './AdminDashboard.jsx'
import DriverPage from './DriverPage.jsx'

export default function App() {
  const [session, setSession] = useState(null)
  const [language, setLanguage] = useState('en')

  if (session === null) {
    return <Login onLogin={setSession} />
  }

  return (
    <div>
      <Navbar
        role={session.role}
        onLogout={() => setSession(null)}
        language={language}
        setLanguage={setLanguage}
      />

      {session.role === 'admin' ? (
        <AdminDashboard language={language} />
      ) : session.role === 'driver' ? (
        <DriverPage language={language} />
      ) : (
        <StudentPage student={session} language={language} />
      )}
    </div>
  )
}

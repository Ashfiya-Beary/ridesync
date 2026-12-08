import { useState } from 'react'
import Navbar from './Navbar.jsx'
import Login from './Login.jsx'
import StudentPage from './StudentPage.jsx'
import AdminDashboard from './AdminDashboard.jsx'

export default function App() {
  const [role, setRole] = useState(null)

  // Nobody is logged in: show the login page
  if (role === null) {
    return <Login onLogin={setRole} />
  }

  // Someone is logged in: show the top bar and the right page
  return (
    <div>
      <Navbar role={role} onLogout={() => setRole(null)} />
      {role === 'admin' ? <AdminDashboard /> : <StudentPage />}
    </div>
  )
}
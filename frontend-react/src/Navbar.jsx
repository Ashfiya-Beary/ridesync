export default function Navbar({ role, onLogout }) {
  return (
    <div className="navbar">
      <div className="brand">RideSync</div>
      <div className="user">
        <span>Logged in as {role}</span>
        <button className="btn btn-light" onClick={onLogout}>Logout</button>
      </div>
    </div>
  )
}
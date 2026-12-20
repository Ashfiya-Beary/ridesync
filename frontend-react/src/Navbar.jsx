
export default function Navbar({
  role,
  onLogout,
  language,
  setLanguage
}) {
  return (
    <div className="navbar">
      <div className="brand">RideSync</div>

      <div className="user">
        <span>Logged in as {role}</span>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="language-select"
          aria-label="Choose language"
        >
          <option value="en">English</option>
          <option value="kn">ಕನ್ನಡ</option>
          <option value="ml">മലയാളം</option>
          <option value="hi">हिन्दी</option>
        </select>

        <button className="btn btn-light" onClick={onLogout}>
          Logout
        </button>
      </div>
    </div>
  )
}

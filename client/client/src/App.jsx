import { NavLink, Route, Routes } from 'react-router-dom'
import { BarChart3, FileText, History, LogIn, Sparkles } from 'lucide-react'
import Dashboard from './pages/Dashboard.jsx'
import HistoryPage from './pages/HistoryPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

const links = [
  { to: '/', label: 'Analyzer', icon: FileText },
  { to: '/history', label: 'History', icon: History },
  { to: '/login', label: 'Login', icon: LogIn },
]

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">
            <Sparkles size={20} />
          </span>
          <div>
            <strong>ResumeIQ</strong>
            <small>Local AI analyzer</small>
          </div>
        </div>

        <nav className="nav-list" aria-label="Primary navigation">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink key={link.to} to={link.to} end={link.to === '/'}>
                <Icon size={18} />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-note">
          <BarChart3 size={18} />
          <span>Gemini scoring, PDF upload, JWT auth, and PostgreSQL history run locally.</span>
        </div>
      </aside>

      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </div>
  )
}

export default App

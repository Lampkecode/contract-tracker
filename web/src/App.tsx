import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import { api } from './api'
import type { AppConfig } from './types'
import { ListPage } from './pages/List'
import { DetailPage } from './pages/Detail'
import { PipelinePage } from './pages/Pipeline'
import { DashboardPage } from './pages/Dashboard'
import { SavedSearchesPage } from './pages/SavedSearches'
import { GuidePage } from './pages/Guide'
import { fmtDate } from './util'

function Header({ config }: { config: AppConfig | null }) {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [lastRefresh, setLastRefresh] = useState<string | null>(null)

  useEffect(() => {
    api.refreshStatus().then((s) => setLastRefresh(s.lastRefreshAt)).catch(() => {})
  }, [])

  const refresh = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const r = await api.refresh()
      if (r.error) setMsg(`Error: ${r.error}`)
      else setMsg(`Pulled ${r.seen} (${r.added} new)`)
      const s = await api.refreshStatus()
      setLastRefresh(s.lastRefreshAt)
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Refresh failed')
    } finally {
      setBusy(false)
      setTimeout(() => setMsg(null), 4000)
    }
  }

  const link = ({ isActive }: { isActive: boolean }) => (isActive ? 'nav-link active' : 'nav-link')

  return (
    <header className="app-header">
      <div className="brand">
        Contract<span className="brand-accent">Tracker</span>
      </div>
      <nav className="nav">
        <NavLink to="/dashboard" className={link}>
          Dashboard
        </NavLink>
        <NavLink to="/" end className={link}>
          Opportunities
        </NavLink>
        <NavLink to="/pipeline" className={link}>
          Pipeline
        </NavLink>
        <NavLink to="/searches" className={link}>
          Saved
        </NavLink>
        <NavLink to="/guide" className={link}>
          Guide
        </NavLink>
      </nav>
      <div className="header-right">
        {msg && <span className="refresh-msg">{msg}</span>}
        <span className="muted small">
          {lastRefresh ? `Updated ${fmtDate(lastRefresh)}` : 'Not yet refreshed'}
        </span>
        <button className="btn btn-primary" onClick={refresh} disabled={busy || !config?.samConfigured}>
          {busy ? 'Refreshing…' : 'Refresh now'}
        </button>
      </div>
    </header>
  )
}

export default function App() {
  const [config, setConfig] = useState<AppConfig | null>(null)

  useEffect(() => {
    api.config().then(setConfig).catch(() => {})
  }, [])

  return (
    <BrowserRouter>
      <Header config={config} />
      <main className="container">
        <Routes>
          <Route path="/" element={<ListPage config={config} />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/opportunity/:id" element={<DetailPage />} />
          <Route path="/pipeline" element={<PipelinePage />} />
          <Route path="/searches" element={<SavedSearchesPage />} />
          <Route path="/guide" element={<GuidePage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

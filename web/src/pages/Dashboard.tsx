import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { DashboardData } from '../types'
import { DeadlineBadge } from '../components/DeadlineBadge'
import { STATUS_LABEL, fmtDate } from '../util'

export function DashboardPage() {
  const [d, setD] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .dashboard()
      .then(setD)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="muted">Loading…</p>
  if (!d) return <p className="muted">No data.</p>

  return (
    <div>
      <h1>Dashboard</h1>

      <div className="stat-grid">
        {(['interested', 'pursuing', 'applied', 'passed'] as const).map((s) => (
          <div key={s} className="stat">
            <div className="stat-num">{d.pipelineCounts[s] ?? 0}</div>
            <div className="stat-label">{STATUS_LABEL[s]}</div>
          </div>
        ))}
        <div className="stat">
          <div className="stat-num">{d.totalCached}</div>
          <div className="stat-label">Cached total</div>
        </div>
        <div className="stat">
          <div className="stat-num">{d.newSinceLastVisit ?? '—'}</div>
          <div className="stat-label">New since last visit</div>
        </div>
      </div>

      <p className="muted small">
        Last refresh: {d.lastRefreshAt ? fmtDate(d.lastRefreshAt) : 'never'} · Previous visit:{' '}
        {d.previousVisitAt ? fmtDate(d.previousVisitAt) : '—'}
      </p>

      <div className="dash-cols">
        <section>
          <h2>Upcoming deadlines</h2>
          {d.upcomingDeadlines.length === 0 ? (
            <p className="muted">No open deadlines in the cache.</p>
          ) : (
            <ul className="deadline-list">
              {d.upcomingDeadlines.map((o) => (
                <li key={o.noticeId}>
                  <Link to={`/opportunity/${encodeURIComponent(o.noticeId)}`}>{o.title}</Link>
                  <div className="row-meta">
                    <span className="muted small">{o.agency || 'Unknown agency'}</span>
                    <DeadlineBadge deadline={o.responseDeadLine} />
                    {o.status && <span className="tag tag-status">{STATUS_LABEL[o.status]}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2>New matches</h2>
          {d.newMatches.length === 0 ? (
            <p className="muted">Nothing new since your last visit.</p>
          ) : (
            <ul className="deadline-list">
              {d.newMatches.map((o) => (
                <li key={o.noticeId}>
                  <Link to={`/opportunity/${encodeURIComponent(o.noticeId)}`}>{o.title}</Link>
                  <div className="row-meta">
                    <span className="muted small">{o.agency || 'Unknown agency'}</span>
                    <DeadlineBadge deadline={o.responseDeadLine} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

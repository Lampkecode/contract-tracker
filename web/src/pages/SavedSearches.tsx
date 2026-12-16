import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import type { SavedSearch } from '../types'

export function SavedSearchesPage() {
  const [searches, setSearches] = useState<SavedSearch[]>([])
  const [loading, setLoading] = useState(true)
  const nav = useNavigate()

  useEffect(() => {
    api
      .searches()
      .then((r) => setSearches(r.searches))
      .finally(() => setLoading(false))
  }, [])

  const del = async (id: number) => {
    if (!window.confirm('Delete this saved search?')) return
    await api.deleteSearch(id)
    setSearches((cur) => cur.filter((s) => s.id !== id))
  }

  if (loading) return <p className="muted">Loading…</p>

  return (
    <div>
      <h1>Saved searches</h1>
      <p className="muted">
        Re-run a saved filter set on the list. The starred default targets your software NAICS/PSC.
      </p>
      <ul className="search-list">
        {searches.map((s) => (
          <li key={s.id} className="search-item">
            <div>
              <strong>{s.name}</strong>
              {s.isDefault && <span className="tag tag-status"> default</span>}
              <div className="muted small">{summarize(s.filters)}</div>
            </div>
            <div className="search-actions">
              <button className="btn btn-primary" onClick={() => nav('/', { state: { filters: s.filters } })}>
                Run on list
              </button>
              {!s.isDefault && (
                <button className="btn" onClick={() => del(s.id)}>
                  Delete
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function summarize(f: SavedSearch['filters']): string {
  const parts: string[] = []
  if (f.keyword) parts.push(`"${f.keyword}"`)
  if (f.naics?.length) parts.push(`NAICS ${f.naics.join('/')}`)
  if (f.pscPrefix) parts.push(`PSC ${f.pscPrefix}*`)
  if (f.setAside) parts.push(f.setAside)
  if (f.state) parts.push(f.state)
  if (f.activeOnly) parts.push('active only')
  return parts.length ? parts.join(' · ') : 'no filters'
}

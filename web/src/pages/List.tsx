import { useEffect, useState, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import { api } from '../api'
import type { AppConfig, Filters, OpportunityLite, SavedSearch } from '../types'
import { FiltersPanel, SOLO_PRESET } from '../components/Filters'
import { OpportunityCard } from '../components/OpportunityCard'

export function ListPage({ config }: { config: AppConfig | null }) {
  const location = useLocation()
  const incoming = (location.state as { filters?: Filters } | null)?.filters
  const [filters, setFilters] = useState<Filters>(incoming ?? SOLO_PRESET)
  const [items, setItems] = useState<OpportunityLite[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<SavedSearch[]>([])

  // Fetch + cache one-line summaries for the good-fit rows that don't have one yet.
  const loadSummaries = useCallback(async (rows: OpportunityLite[]) => {
    const ids = rows
      .filter((o) => o.summary == null && o.biddable && o.fitTier !== 'poor')
      .slice(0, 30)
      .map((o) => o.noticeId)
    if (ids.length === 0) return
    try {
      const { summaries } = await api.summaries(ids)
      setItems((cur) => cur.map((o) => (o.noticeId in summaries ? { ...o, summary: summaries[o.noticeId] } : o)))
    } catch {
      /* leave summaries blank — not critical */
    }
  }, [])

  const load = useCallback(
    async (f: Filters) => {
      setLoading(true)
      setError(null)
      try {
        const r = await api.list(f)
        setItems(r.opportunities)
        setTotal(r.total)
        void loadSummaries(r.opportunities)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load')
      } finally {
        setLoading(false)
      }
    },
    [loadSummaries],
  )

  useEffect(() => {
    void load(filters)
    api.searches().then((r) => setSaved(r.searches)).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const apply = (f: Filters) => {
    setFilters(f)
    void load(f)
  }

  const runSaved = (s: SavedSearch) => apply(s.filters)

  const saveCurrent = async (f: Filters) => {
    const name = window.prompt('Name this search:')
    if (!name) return
    const created = await api.createSearch(name, f)
    setSaved((cur) => [...cur, created])
  }

  return (
    <div>
      <div className="page-head">
        <h1>Opportunities</h1>
        <span className="muted">{total} cached match{total === 1 ? '' : 'es'}</span>
      </div>

      {saved.length > 0 && (
        <div className="saved-chips">
          <span className="muted">Saved:</span>
          {saved.map((s) => (
            <button key={s.id} className="chip" onClick={() => runSaved(s)}>
              {s.name}
              {s.isDefault ? ' ★' : ''}
            </button>
          ))}
        </div>
      )}

      <FiltersPanel initial={filters} onApply={apply} onSave={saveCurrent} />

      {config && !config.samConfigured && (
        <div className="notice">
          No <code>SAM_API_KEY</code> set yet, so nothing has been pulled. Add it to{' '}
          <code>.env</code> (see the README), then click <strong>Refresh now</strong> in the header.
        </div>
      )}

      {error && <div className="notice notice-error">{error}</div>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="empty">
          <p>No opportunities match.</p>
          <p className="muted">
            {config?.samConfigured
              ? 'Try clearing filters, or run a refresh to pull the latest from SAM.gov.'
              : 'Add your API key and refresh to populate the list.'}
          </p>
        </div>
      ) : (
        <div className="card-list">
          {items.map((o) => (
            <OpportunityCard key={o.noticeId} o={o} />
          ))}
        </div>
      )}
    </div>
  )
}

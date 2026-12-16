import { useState } from 'react'
import type { Filters } from '../types'

// Common set-aside codes (SAM `typeOfSetAside`). Not exhaustive — "Any" leaves it open.
const SET_ASIDES: { code: string; label: string }[] = [
  { code: '', label: 'Any set-aside' },
  { code: 'SBA', label: 'Total Small Business' },
  { code: 'SBP', label: 'Partial Small Business' },
  { code: '8A', label: '8(a)' },
  { code: 'WOSB', label: 'Women-Owned (WOSB)' },
  { code: 'EDWOSB', label: 'Economically Disadv. WOSB' },
  { code: 'SDVOSBC', label: 'Service-Disabled Vet-Owned' },
  { code: 'HZC', label: 'HUBZone' },
]

const BIDDABLE_TYPES = ['Combined Synopsis/Solicitation', 'Solicitation', 'Presolicitation']
const NOTICE_TYPES = [
  ...BIDDABLE_TYPES,
  'Sources Sought',
  'Special Notice',
  'Award Notice',
  'Justification',
]

// The default "solo sweet spot": open, biddable, real solicitations only.
export const SOLO_PRESET: Filters = {
  openOnly: true,
  biddableOnly: true,
  types: BIDDABLE_TYPES,
  activeOnly: true,
}

export function FiltersPanel({
  initial,
  onApply,
  onSave,
}: {
  initial: Filters
  onApply: (f: Filters) => void
  onSave?: (f: Filters) => void
}) {
  const [f, setF] = useState<Filters>(initial)
  const set = (patch: Partial<Filters>) => setF((cur) => ({ ...cur, ...patch }))
  const num = (v: string) => (v.trim() === '' ? undefined : Number(v))
  const toggleType = (t: string, on: boolean) => {
    const cur = new Set(f.types ?? [])
    if (on) cur.add(t)
    else cur.delete(t)
    set({ types: cur.size ? [...cur] : undefined })
  }

  return (
    <form
      className="filters"
      onSubmit={(e) => {
        e.preventDefault()
        onApply(f)
      }}
    >
      <div className="filter-row solo-row">
        <label className="checkbox">
          <input type="checkbox" checked={!!f.openOnly} onChange={(e) => set({ openOnly: e.target.checked })} />
          Open for response only
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={!!f.biddableOnly} onChange={(e) => set({ biddableOnly: e.target.checked })} />
          Only ones I can bid on
        </label>
        <label>
          Min solo-fit
          <select
            value={f.minFit ?? ''}
            onChange={(e) => set({ minFit: e.target.value === '' ? undefined : Number(e.target.value) })}
          >
            <option value="">Any</option>
            <option value="40">40+ (maybe)</option>
            <option value="65">65+ (great)</option>
          </select>
        </label>
        <label>
          Min ease
          <select
            value={f.minEase ?? ''}
            onChange={(e) => set({ minEase: e.target.value === '' ? undefined : Number(e.target.value) })}
          >
            <option value="">Any</option>
            <option value="3">3+ stars</option>
            <option value="4">4+ stars</option>
          </select>
        </label>
        <label>
          Sort by
          <select
            value={f.sort ?? 'fit'}
            onChange={(e) => set({ sort: e.target.value as Filters['sort'] })}
          >
            <option value="fit">Best fit</option>
            <option value="ease">Easiest</option>
            <option value="deadline">Deadline</option>
          </select>
        </label>
        <div className="type-group">
          <span className="type-label">Notice types</span>
          <div className="type-checks">
            {NOTICE_TYPES.map((t) => (
              <label key={t} className="type-check">
                <input
                  type="checkbox"
                  checked={f.types ? f.types.includes(t) : false}
                  onChange={(e) => toggleType(t, e.target.checked)}
                />
                {t}
              </label>
            ))}
          </div>
          <span className="hint inline">No types checked = all types shown.</span>
        </div>
      </div>

      <div className="filter-row">
        <label className="grow">
          Keyword
          <input
            value={f.keyword ?? ''}
            placeholder="title, agency, solicitation #"
            onChange={(e) => set({ keyword: e.target.value })}
          />
        </label>
        <label>
          NAICS (comma-sep)
          <input
            value={f.naics?.join(',') ?? ''}
            placeholder="541511,541512"
            onChange={(e) =>
              set({ naics: e.target.value ? e.target.value.split(',').map((s) => s.trim()) : undefined })
            }
          />
        </label>
        <label>
          PSC prefix
          <input
            value={f.pscPrefix ?? ''}
            placeholder="D3"
            onChange={(e) => set({ pscPrefix: e.target.value || undefined })}
          />
        </label>
      </div>

      <div className="filter-row">
        <label>
          Set-aside
          <select value={f.setAside ?? ''} onChange={(e) => set({ setAside: e.target.value || undefined })}>
            {SET_ASIDES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          State
          <input
            value={f.state ?? ''}
            placeholder="VA"
            maxLength={2}
            onChange={(e) => set({ state: e.target.value.toUpperCase() || undefined })}
          />
        </label>
        <label>
          Deadline from
          <input type="date" value={f.deadlineFrom ?? ''} onChange={(e) => set({ deadlineFrom: e.target.value || undefined })} />
        </label>
        <label>
          Deadline to
          <input type="date" value={f.deadlineTo ?? ''} onChange={(e) => set({ deadlineTo: e.target.value || undefined })} />
        </label>
      </div>

      <div className="filter-row">
        <label>
          Posted from
          <input type="date" value={f.postedFrom ?? ''} onChange={(e) => set({ postedFrom: e.target.value || undefined })} />
        </label>
        <label>
          Posted to
          <input type="date" value={f.postedTo ?? ''} onChange={(e) => set({ postedTo: e.target.value || undefined })} />
        </label>
        <label>
          Min value ($)
          <input type="number" value={f.minValue ?? ''} onChange={(e) => set({ minValue: num(e.target.value) })} />
        </label>
        <label>
          Max value ($)
          <input type="number" value={f.maxValue ?? ''} onChange={(e) => set({ maxValue: num(e.target.value) })} />
        </label>
        <label className="checkbox">
          <input type="checkbox" checked={!!f.activeOnly} onChange={(e) => set({ activeOnly: e.target.checked })} />
          Active only
        </label>
      </div>

      <div className="filter-actions">
        <button type="submit" className="btn btn-primary">
          Apply filters
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setF(SOLO_PRESET)
            onApply(SOLO_PRESET)
          }}
        >
          ★ Solo sweet spot
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const empty: Filters = {}
            setF(empty)
            onApply(empty)
          }}
        >
          Clear
        </button>
        {onSave && (
          <button type="button" className="btn" onClick={() => onSave(f)}>
            Save search…
          </button>
        )}
        <p className="hint">
          Value range is best-effort: it only matches notices that carry an award amount. Open
          solicitations rarely publish a value.
        </p>
      </div>
    </form>
  )
}

import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import type { OpportunityFull, PipelineStatus } from '../types'
import { DeadlineBadge } from '../components/DeadlineBadge'
import { FitBadge, FitReasons } from '../components/FitBadge'
import { EaseStars } from '../components/EaseStars'
import { StatusPicker } from '../components/StatusPicker'
import { HowToRespond } from '../components/HowToRespond'
import { Checklist } from '../components/Checklist'
import { fmtDate, fmtMoney } from '../util'

export function DetailPage() {
  const { id = '' } = useParams()
  const [o, setO] = useState<OpportunityFull | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [savedNote, setSavedNote] = useState(false)

  useEffect(() => {
    setO(null)
    setError(null)
    api
      .detail(id)
      .then((d) => {
        setO(d)
        setNotes(d.notes ?? '')
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'))
  }, [id])

  const setStatus = async (status: PipelineStatus | '') => {
    if (!o) return
    await api.setStatus(o.noticeId, status, notes)
    setO({ ...o, status: status === '' ? null : status })
  }

  const saveNotes = async () => {
    if (!o) return
    const status = o.status ?? 'interested'
    await api.setStatus(o.noticeId, status, notes)
    setO({ ...o, status })
    setSavedNote(true)
    setTimeout(() => setSavedNote(false), 1500)
  }

  if (error) return <div className="notice notice-error">{error}</div>
  if (!o) return <p className="muted">Loading…</p>

  return (
    <article className="detail">
      <Link to="/" className="back">
        ← Back to list
      </Link>

      <div className="detail-head">
        <h1>{o.title || 'Untitled'}</h1>
        <DeadlineBadge deadline={o.responseDeadLine} />
      </div>
      <p className="detail-agency">{o.agency || 'Unknown agency'}</p>

      {o.summary && <p className="detail-summary">{o.summary}</p>}

      <div className="fit-panel">
        <div className="fit-panel-top">
          <FitBadge score={o.fit} tier={o.fitTier} />
          <EaseStars ease={o.ease} reasons={o.easeReasons} />
        </div>
        <FitReasons reasons={o.fitReasons} />
        {o.blockers.length > 0 && (
          <p className="blocker-line">⚠ {o.blockers.join(' · ')} — you can’t bid on this one as-is.</p>
        )}
      </div>

      <div className="detail-grid">
        <div>
          <span className="k">Solicitation #</span>
          <span>{o.solicitationNumber || '—'}</span>
        </div>
        <div>
          <span className="k">Notice type</span>
          <span>{o.type || o.baseType || '—'}</span>
        </div>
        <div>
          <span className="k">NAICS</span>
          <span>{o.naics || '—'}</span>
        </div>
        <div>
          <span className="k">PSC</span>
          <span>{o.psc || '—'}</span>
        </div>
        <div>
          <span className="k">Set-aside</span>
          <span>{o.setAsideDesc || o.setAside || 'None'}</span>
        </div>
        <div>
          <span className="k">Posted</span>
          <span>{fmtDate(o.postedDate)}</span>
        </div>
        <div>
          <span className="k">Response deadline</span>
          <span className="deadline-emphasis">{fmtDate(o.responseDeadLine)}</span>
        </div>
        <div>
          <span className="k">Value</span>
          <span>{fmtMoney(o.awardAmount)}</span>
        </div>
        <div>
          <span className="k">Active</span>
          <span>{o.active ?? '—'}</span>
        </div>
      </div>

      <section className="track">
        <h2>Your pipeline</h2>
        <div className="track-row">
          <StatusPicker value={o.status} onChange={setStatus} />
        </div>
        <textarea
          className="notes"
          placeholder="Notes — your angle, who to contact, what's needed to bid…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
        />
        <button className="btn" onClick={saveNotes}>
          {savedNote ? 'Saved ✓' : 'Save notes'}
        </button>
      </section>

      <section className="description">
        <h2>Description</h2>
        {o.descriptionText ? (
          <div className="desc-body" dangerouslySetInnerHTML={{ __html: o.descriptionText }} />
        ) : (
          <p className="muted">
            No description text available from SAM for this notice. Open the official posting below
            for full details.
          </p>
        )}
      </section>

      <HowToRespond o={o} />
      <Checklist noticeId={o.noticeId} />
    </article>
  )
}

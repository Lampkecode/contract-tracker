import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { PipelineItem, PipelineStatus } from '../types'
import { DeadlineBadge } from '../components/DeadlineBadge'
import { STATUS_LABEL } from '../util'

const ORDER: PipelineStatus[] = ['interested', 'pursuing', 'applied', 'passed']

export function PipelinePage() {
  const [items, setItems] = useState<PipelineItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .pipeline()
      .then((r) => setItems(r.pipeline))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="muted">Loading…</p>

  return (
    <div>
      <h1>Pipeline</h1>
      {items.length === 0 && (
        <div className="empty">
          <p>Nothing tracked yet.</p>
          <p className="muted">Open an opportunity and set its status to start tracking it here.</p>
        </div>
      )}
      <div className="board">
        {ORDER.map((status) => {
          const col = items.filter((i) => i.status === status)
          return (
            <div key={status} className="board-col">
              <h2 className={`col-head status-${status}`}>
                {STATUS_LABEL[status]} <span className="count">{col.length}</span>
              </h2>
              {col.map((i) => (
                <Link
                  key={i.noticeId}
                  to={`/opportunity/${encodeURIComponent(i.noticeId)}`}
                  className="board-card"
                >
                  <div className="board-title">{i.title}</div>
                  <div className="muted small">{i.agency || 'Unknown agency'}</div>
                  <DeadlineBadge deadline={i.responseDeadLine} />
                  {i.notes && <div className="board-notes">{i.notes}</div>}
                </Link>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}

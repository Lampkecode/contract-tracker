import { Link } from 'react-router-dom'
import type { OpportunityLite } from '../types'
import { DeadlineBadge } from './DeadlineBadge'
import { FitBadge, FitReasons } from './FitBadge'
import { EaseStars } from './EaseStars'
import { STATUS_LABEL } from '../util'

export function OpportunityCard({ o }: { o: OpportunityLite }) {
  return (
    <Link
      to={`/opportunity/${encodeURIComponent(o.noticeId)}`}
      className={`card ${o.fitTier === 'poor' ? 'card-dim' : ''}`}
    >
      <div className="card-top">
        <div className="card-top-left">
          <FitBadge score={o.fit} tier={o.fitTier} />
          <EaseStars ease={o.ease} reasons={o.easeReasons} />
          <h3 className="card-title">{o.title || 'Untitled'}</h3>
        </div>
        <DeadlineBadge deadline={o.responseDeadLine} />
      </div>
      <div className="card-agency">{o.agency || 'Unknown agency'}</div>
      {o.summary && <p className="card-summary">{o.summary}</p>}
      <FitReasons reasons={o.fitReasons} limit={3} />
      <div className="card-meta">
        {o.type && <span className="tag">{o.type}</span>}
        {o.naics && <span className="tag">NAICS {o.naics}</span>}
        {o.setAsideDesc && <span className="tag tag-setaside">{o.setAsideDesc}</span>}
        {o.state && <span className="tag">{o.state}</span>}
        {o.status && <span className="tag tag-status">{STATUS_LABEL[o.status]}</span>}
        {!o.biddable && <span className="tag tag-inactive">Can’t bid</span>}
      </div>
    </Link>
  )
}

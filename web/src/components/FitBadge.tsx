import type { FitTier } from '../types'

const TIER_LABEL: Record<FitTier, string> = {
  great: 'Great fit',
  ok: 'Maybe',
  poor: 'Poor fit',
}

export function FitBadge({ score, tier }: { score: number; tier: FitTier }) {
  return (
    <span className={`fit-badge fit-${tier}`} title="Solo-fit score (0–100)">
      <span className="fit-score">{score}</span>
      <span className="fit-tier">{TIER_LABEL[tier]}</span>
    </span>
  )
}

// Reason chips: warnings (prefixed "⚠ ") render in a warning style, the rest neutral.
export function FitReasons({ reasons, limit }: { reasons: string[]; limit?: number }) {
  const shown = limit ? reasons.slice(0, limit) : reasons
  if (shown.length === 0) return null
  return (
    <div className="fit-reasons">
      {shown.map((r, i) => (
        <span key={i} className={`reason ${r.startsWith('⚠') ? 'reason-warn' : 'reason-good'}`}>
          {r}
        </span>
      ))}
    </div>
  )
}

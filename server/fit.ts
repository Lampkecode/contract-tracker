// Pure "solo-fit" scorer: how doable is an opportunity for a solo developer (+Claude),
// and can this user even bid on it? No DB import -> unit-testable. All thresholds and
// keyword lists come from config/filters.ts so behavior is tunable in one place.
import { SOLO_PROFILE, FIT_KEYWORDS, SIMPLIFIED_NOTICE_TYPES } from '../config/filters.js'

export type FitTier = 'great' | 'ok' | 'poor'

export interface FitInput {
  title: string | null
  type: string | null
  setAside: string | null
  setAsideDesc: string | null
  descriptionText?: string | null
}

export interface FitResult {
  score: number // 0–100
  tier: FitTier
  reasons: string[] // short chips; warnings are prefixed with "⚠ "
  biddable: boolean
  blockers: string[] // why you can't bid (e.g. missing certification)
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, ' ')
}

function matchesAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n.toLowerCase()))
}

// Which certification (if any) a set-aside requires, and whether the user has it.
function eligibility(setAside: string | null, desc: string | null): {
  biddable: boolean
  blocker: string | null
  setAsideReason: string | null
} {
  const text = `${setAside ?? ''} ${desc ?? ''}`.toLowerCase()

  // Unrestricted / no set-aside — anyone (incl. a plain small business) can bid.
  if (!text.trim() || text.includes('no set aside') || text.includes('n/a')) {
    return { biddable: true, blocker: null, setAsideReason: null }
  }

  // Small-business set-asides: biddable as a small business, and lower competition.
  if (
    (text.includes('small business') || setAside === 'SBA' || setAside === 'SBP') &&
    !text.includes('service-disabled') &&
    !text.includes('women') &&
    !text.includes('8(a)') &&
    !text.includes('8a') &&
    !text.includes('hubzone')
  ) {
    return SOLO_PROFILE.smallBusiness
      ? { biddable: true, blocker: null, setAsideReason: 'Small-business set-aside — less competition' }
      : { biddable: false, blocker: 'Requires small-business status', setAsideReason: null }
  }

  // Certification-gated set-asides.
  const gates: { test: boolean; has: boolean; cert: string }[] = [
    { test: text.includes('service-disabled') || text.includes('sdvosb') || text.includes('veteran'), has: SOLO_PROFILE.veteran, cert: 'SDVOSB/Veteran' },
    { test: text.includes('8(a)') || text.includes('8a'), has: SOLO_PROFILE.eightA, cert: '8(a)' },
    { test: text.includes('women'), has: SOLO_PROFILE.womenOwned, cert: 'WOSB' },
    { test: text.includes('hubzone'), has: SOLO_PROFILE.hubZone, cert: 'HUBZone' },
    { test: text.includes('indian') || text.includes('isbee') || text.includes('tribal'), has: SOLO_PROFILE.tribal, cert: 'tribal (Buy Indian/ISBEE)' },
  ]
  for (const g of gates) {
    if (g.test) {
      return g.has
        ? { biddable: true, blocker: null, setAsideReason: `${g.cert} set-aside — less competition` }
        : { biddable: false, blocker: `Requires ${g.cert} certification`, setAsideReason: null }
    }
  }

  // Some other restriction we don't recognize — assume not biddable but say why vaguely.
  return { biddable: true, blocker: null, setAsideReason: null }
}

function noticeTypeScore(type: string | null): { delta: number; reason: string | null } {
  const t = (type ?? '').toLowerCase()
  if (SIMPLIFIED_NOTICE_TYPES.some((x) => x.toLowerCase() === t))
    return { delta: 20, reason: 'Simplified buy — small scope, fast turnaround' }
  if (t === 'solicitation') return { delta: 8, reason: 'Open solicitation' }
  if (t === 'presolicitation') return { delta: 3, reason: 'Pre-solicitation — bid coming soon' }
  if (t === 'sources sought' || t === 'special notice' || t.includes('rfi'))
    return { delta: -6, reason: '⚠ Market research — not yet biddable' }
  if (t === 'award notice' || t === 'justification' || t.includes('consolidate'))
    return { delta: -30, reason: '⚠ Already awarded / not an open bid' }
  return { delta: 0, reason: null }
}

export function scoreFit(input: FitInput): FitResult {
  const hay = `${input.title ?? ''} ${input.descriptionText ? stripHtml(input.descriptionText) : ''}`.toLowerCase()
  const reasons: string[] = []
  let score = 50

  const elig = eligibility(input.setAside, input.setAsideDesc)
  const blockers: string[] = elig.blocker ? [elig.blocker] : []

  const nt = noticeTypeScore(input.type)
  score += nt.delta
  if (nt.reason) reasons.push(nt.reason)

  const goodMatch = matchesAny(hay, FIT_KEYWORDS.good)
  const resellMatch = matchesAny(hay, FIT_KEYWORDS.reselling)
  if (goodMatch) {
    score += 22
    reasons.push('Looks like custom dev work')
  }
  if (resellMatch) {
    score -= 28
    reasons.push('⚠ Looks like reselling / licenses')
  }
  if (matchesAny(hay, FIT_KEYWORDS.tooBig)) {
    score -= 30
    reasons.push('⚠ Large vehicle (GWAC/IDIQ) — not solo-sized')
  }
  if (matchesAny(hay, FIT_KEYWORDS.barrier)) {
    score -= 18
    reasons.push('⚠ Clearance / on-site / bonding')
  }
  if (elig.setAsideReason) {
    score += 10
    reasons.push(elig.setAsideReason)
  }

  // Pure reselling with no real dev signal → keep it poor, even if the notice type
  // or a set-aside would otherwise lift it.
  if (resellMatch && !goodMatch) score = Math.min(score, 35)

  // Can't bid → cap it low and lead with the blocker.
  if (!elig.biddable) {
    score = Math.min(score, 15)
    reasons.unshift(`⚠ Can't bid: ${blockers[0]}`)
  }

  score = Math.max(0, Math.min(100, score))
  const tier: FitTier = !elig.biddable || score < 40 ? 'poor' : score >= 65 ? 'great' : 'ok'

  return { score, tier, reasons, biddable: elig.biddable, blockers }
}

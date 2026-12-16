// Pure client-side filtering over cached opportunities.
// SAM's API takes a single NAICS/PSC per call and has no value range, so the rich
// filtering happens here over the local DB. No DB import -> unit-testable.

import type { FitTier } from './fit.js'

export interface OpportunityLite {
  noticeId: string
  title: string
  solicitationNumber: string | null
  agency: string | null
  type: string | null
  naics: string | null
  psc: string | null
  setAside: string | null
  setAsideDesc: string | null
  postedDate: string | null
  responseDeadLine: string | null
  active: string | null
  awardAmount: number | null
  state: string | null
  status: string | null
  summary: string | null
  fit: number
  fitTier: FitTier
  fitReasons: string[]
  biddable: boolean
  blockers: string[]
  ease: number
  easeReasons: string[]
}

export interface OppFilter {
  keyword?: string
  naics?: string[] // match any of these exact codes
  pscPrefix?: string // PSC starts-with (e.g. "D3" for the IT/telecom series)
  setAside?: string // exact set-aside code
  state?: string // place-of-performance state code
  postedFrom?: string // ISO date (inclusive)
  postedTo?: string
  deadlineFrom?: string
  deadlineTo?: string
  minValue?: number // best-effort: only matches notices that carry an award amount
  maxValue?: number
  activeOnly?: boolean
  openOnly?: boolean // response deadline is in the future
  types?: string[] // notice types to include (e.g. biddable solicitation types)
  biddableOnly?: boolean // hide set-asides you aren't eligible for
  minFit?: number // minimum solo-fit score (0–100)
  minEase?: number // minimum ease rating (1–5)
  sort?: 'fit' | 'ease' | 'deadline'
}

export function applyFilters(rows: OpportunityLite[], f: OppFilter): OpportunityLite[] {
  const nowIso = new Date().toISOString()
  return rows.filter((r) => {
    if (f.openOnly && (!r.responseDeadLine || r.responseDeadLine <= nowIso)) return false
    if (f.types && f.types.length > 0 && (!r.type || !f.types.includes(r.type))) return false
    if (f.biddableOnly && !r.biddable) return false
    if (f.minFit != null && r.fit < f.minFit) return false
    if (f.keyword) {
      const k = f.keyword.toLowerCase()
      const hay = `${r.title} ${r.agency ?? ''} ${r.solicitationNumber ?? ''}`.toLowerCase()
      if (!hay.includes(k)) return false
    }
    if (f.naics && f.naics.length > 0) {
      if (!r.naics || !f.naics.includes(r.naics)) return false
    }
    if (f.pscPrefix) {
      if (!r.psc || !r.psc.toUpperCase().startsWith(f.pscPrefix.toUpperCase())) return false
    }
    if (f.setAside && r.setAside !== f.setAside) return false
    if (f.state && r.state !== f.state) return false
    if (f.postedFrom && (!r.postedDate || r.postedDate < f.postedFrom)) return false
    if (f.postedTo && (!r.postedDate || r.postedDate > f.postedTo + '￿')) return false
    if (f.deadlineFrom && (!r.responseDeadLine || r.responseDeadLine < f.deadlineFrom)) return false
    if (f.deadlineTo && (!r.responseDeadLine || r.responseDeadLine > f.deadlineTo + '￿')) return false
    if (f.minValue != null && (r.awardAmount == null || r.awardAmount < f.minValue)) return false
    if (f.maxValue != null && (r.awardAmount == null || r.awardAmount > f.maxValue)) return false
    if (f.minEase != null && r.ease < f.minEase) return false
    if (f.activeOnly && r.active !== 'Yes') return false
    return true
  })
}

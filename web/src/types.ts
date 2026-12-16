export type FitTier = 'great' | 'ok' | 'poor'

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
  status: PipelineStatus | null
  summary: string | null
  fit: number
  fitTier: FitTier
  fitReasons: string[]
  biddable: boolean
  blockers: string[]
  ease: number
  easeReasons: string[]
}

export type PipelineStatus = 'interested' | 'pursuing' | 'applied' | 'passed'

export interface PointOfContact {
  fullName?: string
  email?: string
  phone?: string
  type?: string
}

export interface OpportunityFull extends OpportunityLite {
  organizationType: string | null
  type: string | null
  baseType: string | null
  uiLink: string | null
  descriptionUrl: string | null
  descriptionText: string | null
  additionalInfoLink: string | null
  pointOfContact: PointOfContact[]
  placeOfPerformance: unknown
  resourceLinks: string[]
  notes: string | null
}

export interface Filters {
  keyword?: string
  naics?: string[]
  pscPrefix?: string
  setAside?: string
  state?: string
  postedFrom?: string
  postedTo?: string
  deadlineFrom?: string
  deadlineTo?: string
  minValue?: number
  maxValue?: number
  activeOnly?: boolean
  openOnly?: boolean
  types?: string[]
  biddableOnly?: boolean
  minFit?: number
  minEase?: number
  sort?: 'fit' | 'ease' | 'deadline'
}

export interface SavedSearch {
  id: number
  name: string
  filters: Filters
  isDefault: boolean
  createdAt: string
}

export interface PipelineItem {
  noticeId: string
  status: PipelineStatus
  notes: string | null
  updatedAt: string
  title: string
  agency: string | null
  responseDeadLine: string | null
  uiLink: string | null
}

export interface DashboardData {
  upcomingDeadlines: {
    noticeId: string
    title: string
    agency: string | null
    responseDeadLine: string
    status: PipelineStatus | null
  }[]
  newSinceLastVisit: number | null
  newMatches: { noticeId: string; title: string; agency: string | null; responseDeadLine: string | null }[]
  pipelineCounts: Record<PipelineStatus, number>
  totalCached: number
  lastRefreshAt: string | null
  previousVisitAt: string | null
}

export interface AppConfig {
  samConfigured: boolean
  defaultNaics: string[]
  defaultPscPrefix: string
}

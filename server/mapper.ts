// Pure transform: a raw SAM.gov opportunity record -> a flat DB row.
// Kept separate (no DB import) so it's trivially unit-testable.

export interface SamRecord {
  noticeId: string
  title?: string
  solicitationNumber?: string
  fullParentPathName?: string
  organizationType?: string
  naicsCode?: string
  classificationCode?: string
  typeOfSetAside?: string
  typeOfSetAsideDescription?: string
  type?: string
  baseType?: string
  postedDate?: string
  responseDeadLine?: string
  active?: string
  award?: { amount?: string | number } | null
  uiLink?: string
  description?: string
  additionalInfoLink?: string
  pointOfContact?: unknown[]
  placeOfPerformance?: unknown
  resourceLinks?: unknown[]
  links?: unknown[]
  [k: string]: unknown
}

export interface OpportunityRow {
  noticeId: string
  title: string
  solicitationNumber: string | null
  agency: string | null
  organizationType: string | null
  naics: string | null
  psc: string | null
  setAside: string | null
  setAsideDesc: string | null
  type: string | null
  baseType: string | null
  postedDate: string | null
  responseDeadLine: string | null
  active: string | null
  awardAmount: number | null
  uiLink: string | null
  descriptionUrl: string | null
  additionalInfoLink: string | null
  pointOfContact: string
  placeOfPerformance: string
  resourceLinks: string
  raw: string
}

export function mapOpportunity(o: SamRecord): OpportunityRow {
  const rawAmount = o.award?.amount
  const amount =
    rawAmount != null && rawAmount !== '' && !Number.isNaN(Number(rawAmount))
      ? Number(rawAmount)
      : null

  return {
    noticeId: o.noticeId,
    title: o.title ?? '',
    solicitationNumber: o.solicitationNumber ?? null,
    agency: o.fullParentPathName ?? null,
    organizationType: o.organizationType ?? null,
    naics: o.naicsCode ?? null,
    psc: o.classificationCode ?? null,
    setAside: o.typeOfSetAside ?? null,
    setAsideDesc: o.typeOfSetAsideDescription ?? null,
    type: o.type ?? null,
    baseType: o.baseType ?? null,
    postedDate: o.postedDate ?? null,
    responseDeadLine: o.responseDeadLine ?? null,
    active: o.active ?? null,
    awardAmount: amount,
    uiLink: o.uiLink ?? null,
    descriptionUrl: typeof o.description === 'string' ? o.description : null,
    additionalInfoLink: o.additionalInfoLink ?? null,
    pointOfContact: JSON.stringify(o.pointOfContact ?? []),
    placeOfPerformance: JSON.stringify(o.placeOfPerformance ?? null),
    resourceLinks: JSON.stringify(o.resourceLinks ?? o.links ?? []),
    raw: JSON.stringify(o),
  }
}

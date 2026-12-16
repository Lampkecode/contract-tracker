// DB read/write helpers around the opportunities table + pipeline join.
import { db } from './db.js'
import type { OpportunityRow } from './mapper.js'
import type { OpportunityLite } from './filter.js'
import { scoreFit } from './fit.js'
import { summarize } from './summary.js'
import { rateEase } from './ease.js'

const UPSERT = db.prepare(`
  INSERT INTO opportunities (
    noticeId, title, solicitationNumber, agency, organizationType, naics, psc,
    setAside, setAsideDesc, type, baseType, postedDate, responseDeadLine, active,
    awardAmount, uiLink, descriptionUrl, additionalInfoLink, pointOfContact,
    placeOfPerformance, resourceLinks, raw, firstSeenAt, lastFetchedAt
  ) VALUES (
    @noticeId, @title, @solicitationNumber, @agency, @organizationType, @naics, @psc,
    @setAside, @setAsideDesc, @type, @baseType, @postedDate, @responseDeadLine, @active,
    @awardAmount, @uiLink, @descriptionUrl, @additionalInfoLink, @pointOfContact,
    @placeOfPerformance, @resourceLinks, @raw, @now, @now
  )
  ON CONFLICT(noticeId) DO UPDATE SET
    title=excluded.title, solicitationNumber=excluded.solicitationNumber,
    agency=excluded.agency, organizationType=excluded.organizationType,
    naics=excluded.naics, psc=excluded.psc, setAside=excluded.setAside,
    setAsideDesc=excluded.setAsideDesc, type=excluded.type, baseType=excluded.baseType,
    postedDate=excluded.postedDate, responseDeadLine=excluded.responseDeadLine,
    active=excluded.active, awardAmount=excluded.awardAmount, uiLink=excluded.uiLink,
    descriptionUrl=excluded.descriptionUrl, additionalInfoLink=excluded.additionalInfoLink,
    pointOfContact=excluded.pointOfContact, placeOfPerformance=excluded.placeOfPerformance,
    resourceLinks=excluded.resourceLinks, raw=excluded.raw,
    lastFetchedAt=excluded.lastFetchedAt
`)

// Returns true if this noticeId was not in the DB before (a genuinely new match).
export function upsertOpportunity(row: OpportunityRow, nowIso: string): boolean {
  const existed = db.prepare('SELECT 1 FROM opportunities WHERE noticeId = ?').get(row.noticeId)
  UPSERT.run({ ...row, now: nowIso })
  return !existed
}

function stateOf(placeJson: string | null): string | null {
  if (!placeJson) return null
  try {
    const p = JSON.parse(placeJson) as { state?: { code?: string; name?: string } }
    return p?.state?.code ?? p?.state?.name ?? null
  } catch {
    return null
  }
}

interface RawLiteRow {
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
  descriptionText: string | null
  resourceLinks: string | null
  placeOfPerformance: string | null
  status: string | null
}

function attachmentCountOf(resourceLinks: string | null): number {
  if (!resourceLinks) return 0
  try {
    const arr = JSON.parse(resourceLinks)
    return Array.isArray(arr) ? arr.length : 0
  } catch {
    return 0
  }
}

export function allLite(): OpportunityLite[] {
  const rows = db
    .prepare(
      `SELECT o.noticeId, o.title, o.solicitationNumber, o.agency, o.type, o.naics, o.psc,
              o.setAside, o.setAsideDesc, o.postedDate, o.responseDeadLine, o.active,
              o.awardAmount, o.descriptionText, o.resourceLinks, o.placeOfPerformance, p.status
       FROM opportunities o
       LEFT JOIN pipeline p ON p.noticeId = o.noticeId
       ORDER BY o.responseDeadLine IS NULL, o.responseDeadLine ASC`,
    )
    .all() as unknown as RawLiteRow[]
  return rows.map((r) => {
    const fit = scoreFit({
      title: r.title,
      type: r.type,
      setAside: r.setAside,
      setAsideDesc: r.setAsideDesc,
      descriptionText: r.descriptionText,
    })
    const ease = rateEase({
      title: r.title,
      type: r.type,
      attachmentCount: attachmentCountOf(r.resourceLinks),
      descriptionText: r.descriptionText,
    })
    return {
      noticeId: r.noticeId,
      title: r.title,
      solicitationNumber: r.solicitationNumber,
      agency: r.agency,
      type: r.type,
      naics: r.naics,
      psc: r.psc,
      setAside: r.setAside,
      setAsideDesc: r.setAsideDesc,
      postedDate: r.postedDate,
      responseDeadLine: r.responseDeadLine,
      active: r.active,
      awardAmount: r.awardAmount,
      state: stateOf(r.placeOfPerformance),
      status: r.status,
      summary: summarize(r.descriptionText),
      fit: fit.score,
      fitTier: fit.tier,
      fitReasons: fit.reasons,
      biddable: fit.biddable,
      blockers: fit.blockers,
      ease: ease.ease,
      easeReasons: ease.reasons,
    }
  })
}

export interface OpportunityFull extends Record<string, unknown> {
  noticeId: string
  descriptionUrl: string | null
  descriptionText: string | null
}

export function getFull(noticeId: string): OpportunityFull | null {
  const row = db
    .prepare(
      `SELECT o.*, p.status, p.notes
       FROM opportunities o LEFT JOIN pipeline p ON p.noticeId = o.noticeId
       WHERE o.noticeId = ?`,
    )
    .get(noticeId) as Record<string, unknown> | undefined
  if (!row) return null
  for (const k of ['pointOfContact', 'placeOfPerformance', 'resourceLinks', 'raw']) {
    if (typeof row[k] === 'string') {
      try {
        row[k] = JSON.parse(row[k] as string)
      } catch {
        /* leave as-is */
      }
    }
  }
  return row as OpportunityFull
}

export function setDescription(noticeId: string, text: string | null): void {
  db.prepare('UPDATE opportunities SET descriptionText = ? WHERE noticeId = ?').run(
    text,
    noticeId,
  )
}

export function countSince(iso: string): number {
  const r = db
    .prepare('SELECT COUNT(*) AS n FROM opportunities WHERE firstSeenAt > ?')
    .get(iso) as unknown as { n: number }
  return r.n
}

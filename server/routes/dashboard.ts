import { Router } from 'express'
import { db, getMeta, setMeta } from '../db.js'
import { countSince } from '../store.js'
import { scoreFit } from '../fit.js'
import { BIDDABLE_NOTICE_TYPES } from '../../config/filters.js'

export const dashboard = Router()

interface DeadlineRow {
  noticeId: string
  title: string
  agency: string | null
  type: string | null
  setAside: string | null
  setAsideDesc: string | null
  responseDeadLine: string
  status: string | null
}

// GET /api/dashboard — upcoming deadlines, new-since-last-visit, pipeline counts.
// Reading the dashboard advances the "last visit" marker.
dashboard.get('/', (_req, res) => {
  const nowIso = new Date().toISOString()
  const lastVisitAt = getMeta('lastVisitAt')

  // Upcoming deadlines, scoped to open + biddable + solo-doable notice types so the
  // dashboard matches the goal (not the full noisy feed).
  const openRows = db
    .prepare(
      `SELECT o.noticeId, o.title, o.agency, o.type, o.setAside, o.setAsideDesc,
              o.responseDeadLine, p.status
       FROM opportunities o LEFT JOIN pipeline p ON p.noticeId = o.noticeId
       WHERE o.responseDeadLine IS NOT NULL AND o.responseDeadLine >= ?
       ORDER BY o.responseDeadLine ASC`,
    )
    .all(nowIso) as unknown as DeadlineRow[]
  const upcoming = openRows
    .filter(
      (r) =>
        (!r.type || BIDDABLE_NOTICE_TYPES.includes(r.type)) &&
        scoreFit({ title: r.title, type: r.type, setAside: r.setAside, setAsideDesc: r.setAsideDesc }).biddable,
    )
    .slice(0, 25)
    .map((r) => ({ noticeId: r.noticeId, title: r.title, agency: r.agency, responseDeadLine: r.responseDeadLine, status: r.status }))

  const newSince = lastVisitAt ? countSince(lastVisitAt) : null
  const newMatches = lastVisitAt
    ? (db
        .prepare(
          `SELECT noticeId, title, agency, responseDeadLine
           FROM opportunities WHERE firstSeenAt > ?
           ORDER BY firstSeenAt DESC LIMIT 25`,
        )
        .all(lastVisitAt) as unknown as Omit<DeadlineRow, 'status'>[])
    : []

  const counts = db
    .prepare('SELECT status, COUNT(*) AS n FROM pipeline GROUP BY status')
    .all() as unknown as { status: string; n: number }[]
  const pipelineCounts: Record<string, number> = {
    interested: 0,
    pursuing: 0,
    applied: 0,
    passed: 0,
  }
  for (const c of counts) pipelineCounts[c.status] = c.n

  const total = (db.prepare('SELECT COUNT(*) AS n FROM opportunities').get() as unknown as { n: number }).n

  setMeta('lastVisitAt', nowIso)

  res.json({
    upcomingDeadlines: upcoming,
    newSinceLastVisit: newSince,
    newMatches,
    pipelineCounts,
    totalCached: total,
    lastRefreshAt: getMeta('lastRefreshAt'),
    previousVisitAt: lastVisitAt,
  })
})

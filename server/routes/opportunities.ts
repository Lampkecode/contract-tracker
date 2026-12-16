import { Router } from 'express'
import { allLite, getFull, setDescription } from '../store.js'
import { applyFilters, type OppFilter } from '../filter.js'
import { scoreFit } from '../fit.js'
import { rateEase } from '../ease.js'
import { summarize } from '../summary.js'
import { fetchDescription, samConfigured } from '../sam.js'

export const opportunities = Router()

function parseFilter(q: Record<string, unknown>): OppFilter {
  const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
  const num = (v: unknown) => {
    const n = Number(v)
    return typeof v === 'string' && v.trim() && !Number.isNaN(n) ? n : undefined
  }
  const bool = (v: unknown) => v === 'true' || v === '1'
  const naics = str(q.naics)
  const types = str(q.types)
  return {
    keyword: str(q.keyword),
    naics: naics ? naics.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
    pscPrefix: str(q.pscPrefix),
    setAside: str(q.setAside),
    state: str(q.state),
    postedFrom: str(q.postedFrom),
    postedTo: str(q.postedTo),
    deadlineFrom: str(q.deadlineFrom),
    deadlineTo: str(q.deadlineTo),
    minValue: num(q.minValue),
    maxValue: num(q.maxValue),
    activeOnly: bool(q.activeOnly),
    openOnly: bool(q.openOnly),
    types: types ? types.split(',').map((s) => s.trim()).filter(Boolean) : undefined,
    biddableOnly: bool(q.biddableOnly),
    minFit: num(q.minFit),
    minEase: num(q.minEase),
    sort: q.sort === 'ease' || q.sort === 'deadline' ? q.sort : 'fit',
  }
}

// GET /api/opportunities — cached list with client-side filters + sort applied.
opportunities.get('/', (req, res) => {
  const f = parseFilter(req.query as Record<string, unknown>)
  const filtered = applyFilters(allLite(), f)
  const byDeadline = (a: typeof filtered[number], b: typeof filtered[number]) => {
    const ad = a.responseDeadLine ?? '9999'
    const bd = b.responseDeadLine ?? '9999'
    return ad < bd ? -1 : ad > bd ? 1 : 0
  }
  filtered.sort((a, b) => {
    if (f.sort === 'ease') return b.ease - a.ease || b.fit - a.fit
    if (f.sort === 'deadline') return byDeadline(a, b)
    return b.fit - a.fit || byDeadline(a, b) // default: best fit first
  })
  res.json({ total: filtered.length, opportunities: filtered })
})

// POST /api/opportunities/summaries { noticeIds } — fetch + cache the official
// description for each id (if not cached) and return a one-line excerpt. Bounded so a
// list view can fill in summaries for just its good-fit rows without hammering the API.
opportunities.post('/summaries', async (req, res) => {
  const ids = (req.body?.noticeIds as unknown[] | undefined) ?? []
  const noticeIds = ids.filter((x): x is string => typeof x === 'string').slice(0, 30)
  const summaries: Record<string, string | null> = {}

  for (const id of noticeIds) {
    const full = getFull(id)
    if (!full) continue
    let text = full.descriptionText
    if (text == null && full.descriptionUrl && samConfigured()) {
      try {
        text = await fetchDescription(full.descriptionUrl)
        setDescription(id, text)
      } catch {
        text = null
      }
    }
    summaries[id] = summarize(text)
  }
  res.json({ summaries })
})

// GET /api/opportunities/:noticeId — full record; lazily fetches + caches description.
opportunities.get('/:noticeId', async (req, res) => {
  const full = getFull(req.params.noticeId)
  if (!full) return res.status(404).json({ error: 'Not found' })

  if (full.descriptionText == null && full.descriptionUrl && samConfigured()) {
    try {
      const text = await fetchDescription(full.descriptionUrl)
      setDescription(full.noticeId, text)
      full.descriptionText = text
    } catch {
      /* leave description unfetched; UI shows a fallback */
    }
  }

  // Compute fit with the (now possibly fetched) description so the detail view's score
  // reflects the full text, not just the title.
  const fit = scoreFit({
    title: full.title as string | null,
    type: full.type as string | null,
    setAside: full.setAside as string | null,
    setAsideDesc: full.setAsideDesc as string | null,
    descriptionText: full.descriptionText,
  })
  const att = Array.isArray(full.resourceLinks) ? full.resourceLinks.length : 0
  const ease = rateEase({
    title: full.title as string | null,
    type: full.type as string | null,
    attachmentCount: att,
    descriptionText: full.descriptionText,
  })
  res.json({
    ...full,
    summary: summarize(full.descriptionText),
    fit: fit.score,
    fitTier: fit.tier,
    fitReasons: fit.reasons,
    biddable: fit.biddable,
    blockers: fit.blockers,
    ease: ease.ease,
    easeReasons: ease.reasons,
  })
})

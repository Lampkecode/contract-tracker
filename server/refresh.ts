import cron from 'node-cron'
import { DEFAULT_NAICS, DEFAULT_LOOKBACK_DAYS, REFRESH_CRON, REFRESH_ON_STARTUP } from '../config/filters.js'
import { samConfigured, searchByNaics } from './sam.js'
import { mapOpportunity } from './mapper.js'
import { upsertOpportunity } from './store.js'
import { setMeta, getMeta } from './db.js'

export interface RefreshResult {
  ok: boolean
  skipped?: boolean
  seen: number
  added: number
  perNaics: Record<string, number>
  error?: string
  ranAt: string
}

let running = false
let lastResult: RefreshResult | null = null

export function isRefreshing(): boolean {
  return running
}
export function lastRefreshResult(): RefreshResult | null {
  return lastResult
}
export function lastRefreshAt(): string | null {
  return getMeta('lastRefreshAt')
}

export async function runRefresh(): Promise<RefreshResult> {
  const ranAt = new Date().toISOString()
  if (running) return { ok: false, skipped: true, seen: 0, added: 0, perNaics: {}, ranAt }
  if (!samConfigured()) {
    return { ok: false, seen: 0, added: 0, perNaics: {}, error: 'SAM_API_KEY not set', ranAt }
  }

  running = true
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - DEFAULT_LOOKBACK_DAYS)
  const nowIso = new Date().toISOString()
  let seen = 0
  let added = 0
  const perNaics: Record<string, number> = {}

  try {
    for (const naics of DEFAULT_NAICS) {
      const data = await searchByNaics(naics, from, to)
      perNaics[naics] = data.length
      for (const o of data) {
        if (!o.noticeId) continue
        const isNew = upsertOpportunity(mapOpportunity(o as Parameters<typeof mapOpportunity>[0]), nowIso)
        seen++
        if (isNew) added++
      }
    }
    setMeta('lastRefreshAt', nowIso)
    lastResult = { ok: true, seen, added, perNaics, ranAt }
    return lastResult
  } catch (err) {
    lastResult = {
      ok: false,
      seen,
      added,
      perNaics,
      error: err instanceof Error ? err.message : String(err),
      ranAt,
    }
    return lastResult
  } finally {
    running = false
  }
}

// Schedule the background refresh and optionally run once on startup.
export function scheduleRefresh(): void {
  if (!samConfigured()) {
    console.log('[refresh] SAM_API_KEY not set — skipping scheduled refresh.')
    return
  }
  if (cron.validate(REFRESH_CRON)) {
    cron.schedule(REFRESH_CRON, () => {
      console.log('[refresh] scheduled run starting')
      runRefresh().then((r) =>
        console.log(`[refresh] done: seen=${r.seen} added=${r.added}${r.error ? ' error=' + r.error : ''}`),
      )
    })
    console.log(`[refresh] scheduled with cron "${REFRESH_CRON}"`)
  } else {
    console.warn(`[refresh] invalid REFRESH_CRON "${REFRESH_CRON}" — not scheduling`)
  }
  if (REFRESH_ON_STARTUP) {
    console.log('[refresh] startup run')
    runRefresh().then((r) =>
      console.log(`[refresh] startup done: seen=${r.seen} added=${r.added}${r.error ? ' error=' + r.error : ''}`),
    )
  }
}

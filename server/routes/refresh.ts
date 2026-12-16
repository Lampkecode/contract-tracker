import { Router } from 'express'
import { runRefresh, isRefreshing, lastRefreshAt, lastRefreshResult } from '../refresh.js'
import { samConfigured } from '../sam.js'

export const refresh = Router()

// POST /api/refresh — trigger a manual pull now.
refresh.post('/', async (_req, res) => {
  if (!samConfigured()) {
    return res.status(400).json({ error: 'SAM_API_KEY is not set. See the README.' })
  }
  if (isRefreshing()) {
    return res.status(409).json({ error: 'A refresh is already running.' })
  }
  const result = await runRefresh()
  res.json(result)
})

// GET /api/refresh/status
refresh.get('/status', (_req, res) => {
  res.json({
    configured: samConfigured(),
    refreshing: isRefreshing(),
    lastRefreshAt: lastRefreshAt(),
    lastResult: lastRefreshResult(),
  })
})

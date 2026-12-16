import 'dotenv/config'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import './db.js' // initialize schema + seed default search
import { samConfigured } from './sam.js'
import { DEFAULT_NAICS, DEFAULT_PSC_PREFIX } from '../config/filters.js'
import { scheduleRefresh } from './refresh.js'
import { opportunities } from './routes/opportunities.js'
import { pipeline } from './routes/pipeline.js'
import { searches } from './routes/searches.js'
import { dashboard } from './routes/dashboard.js'
import { refresh } from './routes/refresh.js'
import { checklist } from './routes/checklist.js'

const app = express()
app.use(express.json())

// Lets the empty-state UI explain itself when no key is configured.
app.get('/api/config', (_req, res) => {
  res.json({
    samConfigured: samConfigured(),
    defaultNaics: DEFAULT_NAICS,
    defaultPscPrefix: DEFAULT_PSC_PREFIX,
  })
})

app.use('/api/opportunities', opportunities)
app.use('/api/pipeline', pipeline)
app.use('/api/searches', searches)
app.use('/api/dashboard', dashboard)
app.use('/api/refresh', refresh)
app.use('/api/checklist', checklist)

// In production, serve the built frontend from dist/web (if present).
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const webDir = path.resolve(__dirname, '..', 'dist', 'web')
if (fs.existsSync(path.join(webDir, 'index.html'))) {
  app.use(express.static(webDir))
  app.get('*', (_req, res) => res.sendFile(path.join(webDir, 'index.html')))
}

scheduleRefresh()

const port = Number(process.env.PORT) || 3001
app.listen(port, () => {
  console.log(`[server] API on http://localhost:${port}`)
  if (!samConfigured()) {
    console.log('[server] SAM_API_KEY not set — add it to .env, then click "Refresh now".')
  }
})

import { Router } from 'express'
import { db } from '../db.js'

export const pipeline = Router()

const STATUSES = ['interested', 'pursuing', 'applied', 'passed'] as const
type Status = (typeof STATUSES)[number]

interface PipelineRow {
  noticeId: string
  status: Status
  notes: string | null
  updatedAt: string
  title: string
  agency: string | null
  responseDeadLine: string | null
  uiLink: string | null
}

// GET /api/pipeline — every tracked opportunity joined with its basics.
pipeline.get('/', (_req, res) => {
  const rows = db
    .prepare(
      `SELECT p.noticeId, p.status, p.notes, p.updatedAt,
              o.title, o.agency, o.responseDeadLine, o.uiLink
       FROM pipeline p JOIN opportunities o ON o.noticeId = p.noticeId
       ORDER BY o.responseDeadLine IS NULL, o.responseDeadLine ASC`,
    )
    .all() as unknown as PipelineRow[]
  res.json({ pipeline: rows })
})

// PUT /api/pipeline/:noticeId — set status + notes. status:"" removes from pipeline.
pipeline.put('/:noticeId', (req, res) => {
  const { noticeId } = req.params
  const { status, notes } = req.body as { status?: string; notes?: string }

  const exists = db.prepare('SELECT 1 FROM opportunities WHERE noticeId = ?').get(noticeId)
  if (!exists) return res.status(404).json({ error: 'Unknown opportunity' })

  if (status === '' || status == null) {
    db.prepare('DELETE FROM pipeline WHERE noticeId = ?').run(noticeId)
    return res.json({ noticeId, status: null })
  }
  if (!STATUSES.includes(status as Status)) {
    return res.status(400).json({ error: `status must be one of ${STATUSES.join(', ')}` })
  }
  db.prepare(
    `INSERT INTO pipeline (noticeId, status, notes, updatedAt)
     VALUES (@noticeId, @status, @notes, @updatedAt)
     ON CONFLICT(noticeId) DO UPDATE SET
       status=excluded.status, notes=excluded.notes, updatedAt=excluded.updatedAt`,
  ).run({ noticeId, status, notes: notes ?? null, updatedAt: new Date().toISOString() })
  res.json({ noticeId, status, notes: notes ?? null })
})

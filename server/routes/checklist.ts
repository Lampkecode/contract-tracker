import { Router } from 'express'
import { db } from '../db.js'

export const checklist = Router()

// GET /api/checklist/:noticeId — which checklist steps are marked done.
checklist.get('/:noticeId', (req, res) => {
  const row = db
    .prepare('SELECT done FROM checklists WHERE noticeId = ?')
    .get(req.params.noticeId) as unknown as { done: string } | undefined
  let done: string[] = []
  if (row) {
    try {
      const parsed = JSON.parse(row.done)
      if (Array.isArray(parsed)) done = parsed.filter((x): x is string => typeof x === 'string')
    } catch {
      /* default [] */
    }
  }
  res.json({ done })
})

// PUT /api/checklist/:noticeId { done: string[] } — save the checked steps.
checklist.put('/:noticeId', (req, res) => {
  const body = (req.body?.done as unknown) ?? []
  const done = Array.isArray(body) ? body.filter((x): x is string => typeof x === 'string') : []
  db.prepare(
    `INSERT INTO checklists (noticeId, done, updatedAt) VALUES (?, ?, ?)
     ON CONFLICT(noticeId) DO UPDATE SET done = excluded.done, updatedAt = excluded.updatedAt`,
  ).run(req.params.noticeId, JSON.stringify(done), new Date().toISOString())
  res.json({ done })
})

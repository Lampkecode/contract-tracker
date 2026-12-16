import { Router } from 'express'
import { db } from '../db.js'

export const searches = Router()

interface SearchRow {
  id: number
  name: string
  filtersJson: string
  isDefault: number
  createdAt: string
}

function toDto(r: SearchRow) {
  let filters: unknown = {}
  try {
    filters = JSON.parse(r.filtersJson)
  } catch {
    /* keep {} */
  }
  return { id: r.id, name: r.name, filters, isDefault: !!r.isDefault, createdAt: r.createdAt }
}

// GET /api/searches
searches.get('/', (_req, res) => {
  const rows = db
    .prepare('SELECT * FROM saved_searches ORDER BY isDefault DESC, createdAt ASC')
    .all() as unknown as SearchRow[]
  res.json({ searches: rows.map(toDto) })
})

// POST /api/searches { name, filters }
searches.post('/', (req, res) => {
  const { name, filters } = req.body as { name?: string; filters?: unknown }
  if (!name || !name.trim()) return res.status(400).json({ error: 'name is required' })
  const info = db
    .prepare(
      'INSERT INTO saved_searches (name, filtersJson, isDefault, createdAt) VALUES (?, ?, 0, ?)',
    )
    .run(name.trim(), JSON.stringify(filters ?? {}), new Date().toISOString())
  const row = db
    .prepare('SELECT * FROM saved_searches WHERE id = ?')
    .get(info.lastInsertRowid) as unknown as SearchRow
  res.status(201).json(toDto(row))
})

// PUT /api/searches/:id { name?, filters? }
searches.put('/:id', (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT * FROM saved_searches WHERE id = ?').get(id) as unknown as SearchRow | undefined
  if (!row) return res.status(404).json({ error: 'Not found' })
  const { name, filters } = req.body as { name?: string; filters?: unknown }
  db.prepare('UPDATE saved_searches SET name = ?, filtersJson = ? WHERE id = ?').run(
    name?.trim() || row.name,
    filters !== undefined ? JSON.stringify(filters) : row.filtersJson,
    id,
  )
  res.json(toDto(db.prepare('SELECT * FROM saved_searches WHERE id = ?').get(id) as unknown as SearchRow))
})

// DELETE /api/searches/:id (the default search can't be deleted)
searches.delete('/:id', (req, res) => {
  const id = Number(req.params.id)
  const row = db.prepare('SELECT * FROM saved_searches WHERE id = ?').get(id) as unknown as SearchRow | undefined
  if (!row) return res.status(404).json({ error: 'Not found' })
  if (row.isDefault) return res.status(400).json({ error: 'Cannot delete the default search' })
  db.prepare('DELETE FROM saved_searches WHERE id = ?').run(id)
  res.json({ id, deleted: true })
})

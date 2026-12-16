import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'

const dataDir = path.join(process.cwd(), 'data')
fs.mkdirSync(dataDir, { recursive: true })

export const db = new DatabaseSync(path.join(dataDir, 'sam.db'))
db.exec('PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS opportunities (
    noticeId           TEXT PRIMARY KEY,
    title              TEXT,
    solicitationNumber TEXT,
    agency             TEXT,
    organizationType   TEXT,
    naics              TEXT,
    psc                TEXT,
    setAside           TEXT,
    setAsideDesc       TEXT,
    type               TEXT,
    baseType           TEXT,
    postedDate         TEXT,
    responseDeadLine   TEXT,
    active             TEXT,
    awardAmount        REAL,
    uiLink             TEXT,
    descriptionUrl     TEXT,
    descriptionText    TEXT,
    additionalInfoLink TEXT,
    pointOfContact     TEXT,
    placeOfPerformance TEXT,
    resourceLinks      TEXT,
    raw                TEXT,
    firstSeenAt        TEXT,
    lastFetchedAt      TEXT
  );

  CREATE TABLE IF NOT EXISTS pipeline (
    noticeId  TEXT PRIMARY KEY,
    status    TEXT NOT NULL,
    notes     TEXT,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS saved_searches (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    filtersJson TEXT NOT NULL,
    isDefault  INTEGER NOT NULL DEFAULT 0,
    createdAt  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS app_meta (
    key   TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS checklists (
    noticeId  TEXT PRIMARY KEY,
    done      TEXT NOT NULL DEFAULT '[]',
    updatedAt TEXT NOT NULL
  );
`)

export function getMeta(key: string): string | null {
  const row = db.prepare('SELECT value FROM app_meta WHERE key = ?').get(key) as
    | { value: string }
    | undefined
  return row?.value ?? null
}

export function setMeta(key: string, value: string): void {
  db.prepare(
    `INSERT INTO app_meta (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  ).run(key, value)
}

// Seed (and keep current) the app-managed default "Solo sweet spot" search: open,
// biddable, solo-doable notice types. Re-applied on startup so an older seeded default
// is upgraded to the canonical filters when these defaults change.
import { BIDDABLE_NOTICE_TYPES } from '../config/filters.js'

const DEFAULT_SEARCH_NAME = 'Solo sweet spot'
const DEFAULT_SEARCH_FILTERS = JSON.stringify({
  openOnly: true,
  biddableOnly: true,
  types: BIDDABLE_NOTICE_TYPES,
  activeOnly: true,
})

const existingDefault = db
  .prepare('SELECT id FROM saved_searches WHERE isDefault = 1')
  .get() as unknown as { id: number } | undefined
if (existingDefault) {
  db.prepare('UPDATE saved_searches SET name = ?, filtersJson = ? WHERE id = ?').run(
    DEFAULT_SEARCH_NAME,
    DEFAULT_SEARCH_FILTERS,
    existingDefault.id,
  )
} else {
  db.prepare(
    `INSERT INTO saved_searches (name, filtersJson, isDefault, createdAt) VALUES (?, ?, 1, ?)`,
  ).run(DEFAULT_SEARCH_NAME, DEFAULT_SEARCH_FILTERS, new Date().toISOString())
}

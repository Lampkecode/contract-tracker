// Thin client for the SAM.gov "Get Opportunities" API (v2).
// Docs: https://open.gsa.gov/api/get-opportunities-public-api/
// The API key lives only in the SAM_API_KEY env var — never in code.

const BASE = 'https://api.sam.gov/opportunities/v2/search'

export function samConfigured(): boolean {
  return !!process.env.SAM_API_KEY
}

function requireKey(): string {
  const key = process.env.SAM_API_KEY
  if (!key) throw new Error('SAM_API_KEY is not set — add it to your .env file.')
  return key
}

// SAM expects MM/dd/yyyy for postedFrom/postedTo.
function mmddyyyy(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${mm}/${dd}/${d.getFullYear()}`
}

export interface SamRawOpportunity {
  noticeId: string
  [k: string]: unknown
}

// Pull every opportunity for one NAICS code over a posted-date window, paging
// through results. `limit` defaults to 1 on the API, so we must set it explicitly.
export async function searchByNaics(
  naics: string,
  from: Date,
  to: Date,
): Promise<SamRawOpportunity[]> {
  const key = requireKey()
  const limit = 1000
  let offset = 0
  const out: SamRawOpportunity[] = []

  for (;;) {
    const url = new URL(BASE)
    url.searchParams.set('api_key', key)
    url.searchParams.set('postedFrom', mmddyyyy(from))
    url.searchParams.set('postedTo', mmddyyyy(to))
    url.searchParams.set('ncode', naics)
    url.searchParams.set('limit', String(limit))
    url.searchParams.set('offset', String(offset))

    const res = await fetch(url)
    if (!res.ok) {
      const body = await res.text().catch(() => '')
      throw new Error(`SAM API ${res.status} for NAICS ${naics}: ${body.slice(0, 300)}`)
    }
    const json = (await res.json()) as {
      totalRecords?: number
      opportunitiesData?: SamRawOpportunity[]
    }
    const data = json.opportunitiesData ?? []
    out.push(...data)
    offset += data.length
    if (data.length === 0 || offset >= (json.totalRecords ?? 0)) break
  }
  return out
}

// The `description` field on an opportunity is a URL; the real text needs a second
// authenticated call. Returns null on any miss (incl. "Description not found").
export async function fetchDescription(descUrl: string | null): Promise<string | null> {
  if (!descUrl) return null
  const key = requireKey()
  const sep = descUrl.includes('?') ? '&' : '?'
  const res = await fetch(`${descUrl}${sep}api_key=${key}`)
  if (!res.ok) return null
  const text = await res.text()
  // The endpoint sometimes returns JSON { description: "..." }, sometimes raw HTML/text.
  try {
    const j = JSON.parse(text) as { description?: string }
    if (j && typeof j.description === 'string') return j.description
  } catch {
    /* not JSON — fall through */
  }
  if (text.includes('Description not found')) return null
  return text
}

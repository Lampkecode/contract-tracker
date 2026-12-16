import type {
  AppConfig,
  DashboardData,
  Filters,
  OpportunityFull,
  OpportunityLite,
  PipelineItem,
  PipelineStatus,
  SavedSearch,
} from './types'

async function j<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error((body as { error?: string }).error || `${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

function toQuery(f: Filters): string {
  const p = new URLSearchParams()
  if (f.keyword) p.set('keyword', f.keyword)
  if (f.naics?.length) p.set('naics', f.naics.join(','))
  if (f.pscPrefix) p.set('pscPrefix', f.pscPrefix)
  if (f.setAside) p.set('setAside', f.setAside)
  if (f.state) p.set('state', f.state)
  if (f.postedFrom) p.set('postedFrom', f.postedFrom)
  if (f.postedTo) p.set('postedTo', f.postedTo)
  if (f.deadlineFrom) p.set('deadlineFrom', f.deadlineFrom)
  if (f.deadlineTo) p.set('deadlineTo', f.deadlineTo)
  if (f.minValue != null) p.set('minValue', String(f.minValue))
  if (f.maxValue != null) p.set('maxValue', String(f.maxValue))
  if (f.activeOnly) p.set('activeOnly', 'true')
  if (f.openOnly) p.set('openOnly', 'true')
  if (f.types?.length) p.set('types', f.types.join(','))
  if (f.biddableOnly) p.set('biddableOnly', 'true')
  if (f.minFit != null) p.set('minFit', String(f.minFit))
  if (f.minEase != null) p.set('minEase', String(f.minEase))
  if (f.sort) p.set('sort', f.sort)
  return p.toString()
}

export const api = {
  config: () => j<AppConfig>('/api/config'),

  list: (f: Filters) =>
    j<{ total: number; opportunities: OpportunityLite[] }>(`/api/opportunities?${toQuery(f)}`),
  detail: (id: string) => j<OpportunityFull>(`/api/opportunities/${encodeURIComponent(id)}`),
  summaries: (noticeIds: string[]) =>
    j<{ summaries: Record<string, string | null> }>('/api/opportunities/summaries', {
      method: 'POST',
      body: JSON.stringify({ noticeIds }),
    }),

  refresh: () => j<{ ok: boolean; seen: number; added: number; error?: string }>('/api/refresh', { method: 'POST' }),
  refreshStatus: () =>
    j<{ configured: boolean; refreshing: boolean; lastRefreshAt: string | null }>('/api/refresh/status'),

  dashboard: () => j<DashboardData>('/api/dashboard'),

  pipeline: () => j<{ pipeline: PipelineItem[] }>('/api/pipeline'),
  setStatus: (noticeId: string, status: PipelineStatus | '', notes?: string) =>
    j(`/api/pipeline/${encodeURIComponent(noticeId)}`, {
      method: 'PUT',
      body: JSON.stringify({ status, notes }),
    }),

  getChecklist: (noticeId: string) =>
    j<{ done: string[] }>(`/api/checklist/${encodeURIComponent(noticeId)}`),
  setChecklist: (noticeId: string, done: string[]) =>
    j<{ done: string[] }>(`/api/checklist/${encodeURIComponent(noticeId)}`, {
      method: 'PUT',
      body: JSON.stringify({ done }),
    }),

  searches: () => j<{ searches: SavedSearch[] }>('/api/searches'),
  createSearch: (name: string, filters: Filters) =>
    j<SavedSearch>('/api/searches', { method: 'POST', body: JSON.stringify({ name, filters }) }),
  deleteSearch: (id: number) => j(`/api/searches/${id}`, { method: 'DELETE' }),
}

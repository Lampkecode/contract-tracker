export function fmtDate(s: string | null | undefined): string {
  if (!s) return '—'
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return s
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function fmtMoney(n: number | null | undefined): string {
  if (n == null) return 'Value not listed'
  return n.toLocaleString(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

export interface DeadlineInfo {
  text: string
  days: number | null
  level: 'past' | 'urgent' | 'soon' | 'ok' | 'none'
}

export function deadlineInfo(s: string | null | undefined): DeadlineInfo {
  if (!s) return { text: 'No deadline', days: null, level: 'none' }
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return { text: s, days: null, level: 'none' }
  const days = Math.ceil((d.getTime() - Date.now()) / 86_400_000)
  if (days < 0) return { text: `Closed ${fmtDate(s)}`, days, level: 'past' }
  if (days === 0) return { text: 'Due today', days, level: 'urgent' }
  if (days <= 7) return { text: `${days}d left`, days, level: 'urgent' }
  if (days <= 21) return { text: `${days}d left`, days, level: 'soon' }
  return { text: `Due ${fmtDate(s)}`, days, level: 'ok' }
}

export const STATUS_LABEL: Record<string, string> = {
  interested: 'Interested',
  pursuing: 'Pursuing',
  applied: 'Applied',
  passed: 'Passed',
}

// Pure "ease" rating: how much build effort for a solo dev (+Claude), 1–5 (5 = easiest).
// Deterministic, no AI. Distinct from fit (which is about can-I-bid + solo-doable); ease is
// about scope/size. No DB import -> unit-testable.
import { EASE_KEYWORDS, EASE_THRESHOLDS, FIT_KEYWORDS } from '../config/filters.js'

export interface EaseInput {
  title: string | null
  type: string | null
  attachmentCount?: number
  descriptionText?: string | null
}

export interface EaseResult {
  ease: 1 | 2 | 3 | 4 | 5
  reasons: string[]
}

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ')
}

function matchesAny(haystack: string, needles: string[]): boolean {
  return needles.some((n) => haystack.includes(n.toLowerCase()))
}

export function rateEase(input: EaseInput): EaseResult {
  const desc = input.descriptionText ? stripHtml(input.descriptionText) : ''
  const hay = `${input.title ?? ''} ${desc}`.toLowerCase()
  const reasons: string[] = []
  let pts = 3 // neutral middle

  // Notice type — simplified buys are smaller, faster.
  const t = (input.type ?? '').toLowerCase()
  if (t === 'combined synopsis/solicitation') {
    pts += 1
    reasons.push('Simplified buy')
  } else if (t === 'presolicitation') {
    pts += 0.5
  }

  // Scope keywords — "hard" signals dominate (a big-scope notice isn't small just
  // because the word "form" appears somewhere in a long description).
  const hardScope = matchesAny(hay, EASE_KEYWORDS.hard)
  if (hardScope) {
    pts -= 1
    reasons.push('Big / involved scope')
  } else if (matchesAny(hay, EASE_KEYWORDS.simple)) {
    pts += 1
    reasons.push('Small, fixed scope')
  }
  if (matchesAny(hay, FIT_KEYWORDS.tooBig)) {
    pts -= 1.5
    reasons.push('Large vehicle')
  }
  if (matchesAny(hay, FIT_KEYWORDS.barrier)) {
    pts -= 1
    reasons.push('Clearance / on-site overhead')
  }

  // Description length (only meaningful once the text is cached).
  const len = desc.trim().length
  if (len > 0) {
    if (len < EASE_THRESHOLDS.descShort) {
      pts += 0.5
      reasons.push('Short, focused description')
    } else if (len > EASE_THRESHOLDS.descHuge) {
      pts -= 1
      reasons.push('Very long requirements')
    } else if (len > EASE_THRESHOLDS.descLong) {
      pts -= 0.5
      reasons.push('Long requirements')
    }
  }

  // Attachment count.
  const att = input.attachmentCount ?? 0
  if (att > 0) {
    if (att <= EASE_THRESHOLDS.attachFew) {
      pts += 0.5
    } else if (att >= EASE_THRESHOLDS.attachMany) {
      pts -= 1
      reasons.push('Many attachments (complex)')
    }
  }

  const ease = Math.max(1, Math.min(5, Math.round(pts))) as 1 | 2 | 3 | 4 | 5
  return { ease, reasons }
}

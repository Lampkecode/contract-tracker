// Pure, no-AI one-line summary: an excerpt of the agency's own description text.
// Strips HTML, decodes the common entities, skips procurement boilerplate, and returns
// the first substantive sentence. No DB import -> unit-testable.

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&rsquo;': "'",
  '&lsquo;': "'",
  '&ldquo;': '"',
  '&rdquo;': '"',
  '&ndash;': '–',
  '&mdash;': '—',
}

// Sentences that are pure procurement formality, not a description of the work.
const BOILERPLATE = [
  /^this is a combined synopsis/i,
  /^this (synopsis|notice|announcement|solicitation|is issued|rfi|sources sought)/i,
  /^the government (intends|is seeking|anticipates|will)/i,
  /^this (acquisition|requirement) is/i,
  /combined synopsis\/solicitation/i,
  /incorporat(es|ed) (the )?provisions/i,
  /^in accordance with/i,
  /^see attach/i,
  /^solicitation number/i,
  /^updated as of/i,
  /^amendment\b/i,
  /^adding amendment/i,
  /^dear /i,
  /^the applicable naics/i,
  /naics code/i,
  /question and response process/i,
  /^\(?[ivx]+\)?\s/i, // leading roman-numeral list markers
  /^\d{1,2}\/\d{1,2}\/\d{2,4}/, // leading date
]

export function summarize(text: string | null | undefined, maxLen = 220): string | null {
  if (!text) return null
  let s = text.replace(/<[^>]*>/g, ' ')
  for (const [ent, ch] of Object.entries(ENTITIES)) s = s.split(ent).join(ch)
  s = s.replace(/&#\d+;/g, ' ').replace(/\s+/g, ' ').trim()
  if (!s || /description not found/i.test(s)) return null

  // Split into rough sentences; keep the first substantive, non-boilerplate one.
  const sentences = s.split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
  for (const raw of sentences) {
    const sent = raw.trim()
    if (sent.length < 25) continue
    if (BOILERPLATE.some((re) => re.test(sent))) continue
    return clip(sent, maxLen)
  }
  // Nothing passed the filter — fall back to the cleaned head of the text.
  return clip(s, maxLen)
}

function clip(s: string, maxLen: number): string {
  if (s.length <= maxLen) return s
  const cut = s.slice(0, maxLen)
  const lastSpace = cut.lastIndexOf(' ')
  return (lastSpace > maxLen * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…'
}

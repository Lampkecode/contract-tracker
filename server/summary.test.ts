import { describe, it, expect } from 'vitest'
import { summarize } from './summary'

describe('summarize', () => {
  it('strips HTML and decodes entities', () => {
    const out = summarize('<p>Build a <strong>custom&nbsp;web portal</strong> for grant tracking.</p>')
    expect(out).toBe('Build a custom web portal for grant tracking.')
  })

  it('skips procurement boilerplate to the first substantive sentence', () => {
    const html =
      '<div>This is a combined synopsis/solicitation. ' +
      'The contractor shall develop a web-based inventory management application for the depot.</div>'
    expect(summarize(html)).toMatch(/develop a web-based inventory management application/)
  })

  it('returns null for missing or empty descriptions', () => {
    expect(summarize(null)).toBeNull()
    expect(summarize('   ')).toBeNull()
    expect(summarize('Description not found')).toBeNull()
  })

  it('clips long text on a word boundary with an ellipsis', () => {
    const long = 'The contractor shall ' + 'design and build software '.repeat(20) + 'system.'
    const out = summarize(long, 80)!
    expect(out.length).toBeLessThanOrEqual(81)
    expect(out.endsWith('…')).toBe(true)
    expect(out.endsWith(' …')).toBe(false) // trimmed before the ellipsis
    expect(long).toContain(out.slice(0, -1)) // excerpt is verbatim from the source
  })

  it('falls back to the cleaned head when every sentence looks like boilerplate', () => {
    const out = summarize('This is a combined synopsis/solicitation issued under FAR 13.')
    expect(out).toMatch(/combined synopsis/i)
  })
})

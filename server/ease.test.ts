import { describe, it, expect } from 'vitest'
import { rateEase, type EaseInput } from './ease'

function inp(over: Partial<EaseInput>): EaseInput {
  return {
    title: 'Custom application development',
    type: 'Solicitation',
    attachmentCount: 2,
    descriptionText: null,
    ...over,
  }
}

describe('rateEase', () => {
  it('rates a small, fixed-scope website job as easy (4–5)', () => {
    const r = rateEase(inp({ title: 'Agency website update', type: 'Combined Synopsis/Solicitation', attachmentCount: 1 }))
    expect(r.ease).toBeGreaterThanOrEqual(4)
    expect(r.reasons).toContain('Small, fixed scope')
  })

  it('rates a huge multi-attachment GWAC vehicle as hardest (1)', () => {
    const r = rateEase(
      inp({
        title: 'Polaris GWAC Multiple Award IDIQ enterprise platform',
        type: 'Solicitation',
        attachmentCount: 38,
        descriptionText: 'x'.repeat(17000),
      }),
    )
    expect(r.ease).toBe(1)
    expect(r.reasons).toContain('Large vehicle')
  })

  it('lowers ease for clearance / on-site barriers', () => {
    const barrier = rateEase(inp({ title: 'Software dev requiring Top Secret clearance and on-site staff' }))
    const plain = rateEase(inp({ title: 'Software dev, remote' }))
    expect(barrier.ease).toBeLessThan(plain.ease)
  })

  it('shifts ease down as the description gets longer', () => {
    const short = rateEase(inp({ descriptionText: 'Build a small form.' }))
    const huge = rateEase(inp({ descriptionText: 'y'.repeat(7000) }))
    expect(huge.ease).toBeLessThan(short.ease)
  })

  it('always returns an integer within 1–5', () => {
    for (const t of ['Combined Synopsis/Solicitation', 'Solicitation', 'Award Notice', null]) {
      const r = rateEase(inp({ type: t, title: 'enterprise integration modernization platform', attachmentCount: 50 }))
      expect(r.ease).toBeGreaterThanOrEqual(1)
      expect(r.ease).toBeLessThanOrEqual(5)
      expect(Number.isInteger(r.ease)).toBe(true)
    }
  })

  it('refines a vague title once the description reveals small scope', () => {
    const vague = rateEase(inp({ title: 'IT services', descriptionText: null, attachmentCount: 1 }))
    const small = rateEase(inp({ title: 'IT services', descriptionText: 'Build a single simple landing page.', attachmentCount: 1 }))
    expect(small.ease).toBeGreaterThanOrEqual(vague.ease)
  })
})

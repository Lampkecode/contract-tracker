import { describe, it, expect } from 'vitest'
import { scoreFit, type FitInput } from './fit'

function inp(over: Partial<FitInput>): FitInput {
  return {
    title: 'Custom web application development',
    type: 'Combined Synopsis/Solicitation',
    setAside: null,
    setAsideDesc: 'No Set aside used',
    descriptionText: null,
    ...over,
  }
}

describe('scoreFit — eligibility', () => {
  it('a plain small business can bid on unrestricted notices', () => {
    const r = scoreFit(inp({ setAsideDesc: 'No Set aside used' }))
    expect(r.biddable).toBe(true)
    expect(r.blockers).toHaveLength(0)
  })

  it('a small-business set-aside is biddable and rewarded', () => {
    const r = scoreFit(inp({ setAside: 'SBA', setAsideDesc: 'Total Small Business Set-Aside (FAR 19.5)' }))
    expect(r.biddable).toBe(true)
    expect(r.reasons.some((x) => x.toLowerCase().includes('small-business'))).toBe(true)
  })

  it('blocks an SDVOSB set-aside when the user has no veteran cert', () => {
    const r = scoreFit(inp({ setAsideDesc: 'Service-Disabled Veteran-Owned Small Business Set Aside' }))
    expect(r.biddable).toBe(false)
    expect(r.blockers[0]).toMatch(/SDVOSB|Veteran/)
    expect(r.tier).toBe('poor')
  })

  it('blocks an 8(a) set-aside', () => {
    const r = scoreFit(inp({ setAsideDesc: '8(a) Sole Source' }))
    expect(r.biddable).toBe(false)
    expect(r.blockers[0]).toContain('8(a)')
  })
})

describe('scoreFit — work-type signals', () => {
  it('scores custom development work as a great fit', () => {
    const r = scoreFit(inp({ title: 'Custom software development for a data dashboard' }))
    expect(r.tier).toBe('great')
    expect(r.score).toBeGreaterThanOrEqual(65)
  })

  it('flags license/subscription reselling as a poor fit', () => {
    const r = scoreFit(inp({ title: 'Microsoft 365 License Subscription Renewal', type: 'Solicitation' }))
    expect(r.reasons.some((x) => x.startsWith('⚠') && /resell|licens/i.test(x))).toBe(true)
    expect(r.tier).toBe('poor')
  })

  it('flags giant vehicles (GWAC/IDIQ) as not solo-sized', () => {
    const r = scoreFit(inp({ title: 'Polaris GWAC Multiple Award IDIQ Pool', type: 'Solicitation' }))
    expect(r.reasons.some((x) => x.startsWith('⚠') && /vehicle|GWAC|IDIQ/i.test(x))).toBe(true)
  })

  it('penalizes clearance / on-site barriers', () => {
    const clear = scoreFit(inp({ title: 'Software dev requiring Top Secret clearance and on-site work' }))
    const plain = scoreFit(inp({ title: 'Software development, remote' }))
    expect(clear.score).toBeLessThan(plain.score)
  })

  it('refines the score using fetched description text', () => {
    const titleOnly = scoreFit(inp({ title: 'IT services', descriptionText: null }))
    const withDesc = scoreFit(inp({ title: 'IT services', descriptionText: 'Build a custom web application and API integration.' }))
    expect(withDesc.score).toBeGreaterThan(titleOnly.score)
  })
})

describe('scoreFit — tiers', () => {
  it('rates research/award notice types lower than a simplified solicitation', () => {
    const sources = scoreFit(inp({ title: 'Generic IT support', type: 'Sources Sought' }))
    const combined = scoreFit(inp({ title: 'Custom application development', type: 'Combined Synopsis/Solicitation' }))
    expect(combined.score).toBeGreaterThan(sources.score)
  })
})

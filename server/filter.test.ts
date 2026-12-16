import { describe, it, expect } from 'vitest'
import { applyFilters, type OpportunityLite } from './filter'

function opp(over: Partial<OpportunityLite>): OpportunityLite {
  return {
    noticeId: over.noticeId ?? 'n1',
    title: 'Custom software development',
    solicitationNumber: 'ABC-123',
    agency: 'Dept of Test',
    type: 'Solicitation',
    naics: '541511',
    psc: 'D307',
    setAside: 'SBA',
    setAsideDesc: 'Total Small Business',
    postedDate: '2026-05-01',
    responseDeadLine: '2026-07-01T17:00:00-04:00',
    active: 'Yes',
    awardAmount: null,
    state: 'VA',
    status: null,
    summary: null,
    fit: 70,
    fitTier: 'great',
    fitReasons: [],
    biddable: true,
    blockers: [],
    ease: 3,
    easeReasons: [],
    ...over,
  }
}

describe('applyFilters', () => {
  it('matches keyword against title, agency, and solicitation number', () => {
    const rows = [opp({}), opp({ noticeId: 'n2', title: 'Janitorial', agency: 'GSA', solicitationNumber: 'X' })]
    expect(applyFilters(rows, { keyword: 'software' }).map((r) => r.noticeId)).toEqual(['n1'])
    expect(applyFilters(rows, { keyword: 'gsa' }).map((r) => r.noticeId)).toEqual(['n2'])
    expect(applyFilters(rows, { keyword: 'abc-123' }).map((r) => r.noticeId)).toEqual(['n1'])
  })

  it('filters by any of several NAICS codes', () => {
    const rows = [opp({ naics: '541511' }), opp({ noticeId: 'n2', naics: '561720' })]
    expect(applyFilters(rows, { naics: ['541511', '541512'] }).map((r) => r.noticeId)).toEqual(['n1'])
  })

  it('matches PSC by prefix (the D3xx series)', () => {
    const rows = [opp({ psc: 'D307' }), opp({ noticeId: 'n2', psc: 'R425' })]
    expect(applyFilters(rows, { pscPrefix: 'D3' }).map((r) => r.noticeId)).toEqual(['n1'])
  })

  it('value range only matches notices that carry an award amount', () => {
    const rows = [
      opp({ noticeId: 'awarded', awardAmount: 250_000 }),
      opp({ noticeId: 'open', awardAmount: null }),
    ]
    const out = applyFilters(rows, { minValue: 100_000, maxValue: 500_000 })
    expect(out.map((r) => r.noticeId)).toEqual(['awarded'])
  })

  it('respects activeOnly and an inclusive deadline upper bound', () => {
    const rows = [
      opp({ noticeId: 'active', active: 'Yes', responseDeadLine: '2026-07-01T17:00:00-04:00' }),
      opp({ noticeId: 'inactive', active: 'No' }),
    ]
    expect(applyFilters(rows, { activeOnly: true }).map((r) => r.noticeId)).toEqual(['active'])
    // deadlineTo is a plain date; a same-day timestamped deadline should still match.
    expect(applyFilters(rows, { deadlineTo: '2026-07-01' }).some((r) => r.noticeId === 'active')).toBe(true)
  })

  it('returns everything when no filters are set', () => {
    const rows = [opp({}), opp({ noticeId: 'n2' })]
    expect(applyFilters(rows, {})).toHaveLength(2)
  })

  it('openOnly keeps only future deadlines', () => {
    const rows = [
      opp({ noticeId: 'future', responseDeadLine: '2099-01-01T00:00:00-04:00' }),
      opp({ noticeId: 'past', responseDeadLine: '2020-01-01T00:00:00-04:00' }),
      opp({ noticeId: 'none', responseDeadLine: null }),
    ]
    expect(applyFilters(rows, { openOnly: true }).map((r) => r.noticeId)).toEqual(['future'])
  })

  it('types filters to the chosen notice types', () => {
    const rows = [
      opp({ noticeId: 'sol', type: 'Solicitation' }),
      opp({ noticeId: 'ss', type: 'Sources Sought' }),
    ]
    expect(applyFilters(rows, { types: ['Solicitation'] }).map((r) => r.noticeId)).toEqual(['sol'])
  })

  it('biddableOnly hides ones you cannot bid on', () => {
    const rows = [opp({ noticeId: 'yes', biddable: true }), opp({ noticeId: 'no', biddable: false })]
    expect(applyFilters(rows, { biddableOnly: true }).map((r) => r.noticeId)).toEqual(['yes'])
  })

  it('minFit drops low-scoring rows', () => {
    const rows = [opp({ noticeId: 'hi', fit: 80 }), opp({ noticeId: 'lo', fit: 30 })]
    expect(applyFilters(rows, { minFit: 65 }).map((r) => r.noticeId)).toEqual(['hi'])
  })

  it('minEase drops harder rows', () => {
    const rows = [opp({ noticeId: 'easy', ease: 5 }), opp({ noticeId: 'hard', ease: 2 })]
    expect(applyFilters(rows, { minEase: 4 }).map((r) => r.noticeId)).toEqual(['easy'])
  })
})

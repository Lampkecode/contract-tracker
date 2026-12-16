import { describe, it, expect } from 'vitest'
import { mapOpportunity, type SamRecord } from './mapper'

const base: SamRecord = {
  noticeId: 'abc123',
  title: 'Custom Computer Programming',
  fullParentPathName: 'GSA.FAS.Region 1',
  naicsCode: '541511',
  classificationCode: 'D307',
  typeOfSetAside: 'SBA',
  typeOfSetAsideDescription: 'Total Small Business',
  postedDate: '2026-05-01',
  responseDeadLine: '2026-06-01T17:00:00-04:00',
  active: 'Yes',
  uiLink: 'https://sam.gov/opp/abc123/view',
  description: 'https://api.sam.gov/.../abc123/description',
  pointOfContact: [{ fullName: 'Jane Doe', email: 'jane@gsa.gov' }],
}

describe('mapOpportunity', () => {
  it('maps SAM field names to flat row columns', () => {
    const row = mapOpportunity(base)
    expect(row.noticeId).toBe('abc123')
    expect(row.agency).toBe('GSA.FAS.Region 1')
    expect(row.naics).toBe('541511')
    expect(row.psc).toBe('D307')
    expect(row.setAsideDesc).toBe('Total Small Business')
    expect(row.uiLink).toContain('sam.gov')
  })

  it('captures the description URL (not text) for lazy fetching', () => {
    const row = mapOpportunity(base)
    expect(row.descriptionUrl).toContain('/description')
  })

  it('parses an award amount only when present and numeric', () => {
    expect(mapOpportunity(base).awardAmount).toBeNull()
    expect(mapOpportunity({ ...base, award: { amount: '250000' } }).awardAmount).toBe(250000)
    expect(mapOpportunity({ ...base, award: { amount: '' } }).awardAmount).toBeNull()
  })

  it('serializes JSON columns and preserves the raw record', () => {
    const row = mapOpportunity(base)
    expect(JSON.parse(row.pointOfContact)).toHaveLength(1)
    expect(JSON.parse(row.raw).noticeId).toBe('abc123')
  })

  it('tolerates missing optional fields', () => {
    const row = mapOpportunity({ noticeId: 'x' })
    expect(row.title).toBe('')
    expect(row.agency).toBeNull()
    expect(row.pointOfContact).toBe('[]')
  })
})

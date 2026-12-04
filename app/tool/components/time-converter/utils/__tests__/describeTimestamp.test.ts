import { describe, it, expect } from 'vitest'
import { describeTimestamp } from '../conversionUtils'

describe('describeTimestamp', () => {
  const now = new Date('2026-01-10T00:00:00Z')

  it('detects seconds vs milliseconds with relative time', () => {
    const sec = describeTimestamp(String(Date.parse('2026-01-07T00:00:00Z') / 1000), now)
    expect(sec).toEqual({ unit: '秒', relative: '3 天前' })
    const ms = describeTimestamp(String(Date.parse('2026-01-07T00:00:00Z')), now)
    expect(ms?.unit).toBe('毫秒')
  })

  it('says 刚刚 for the current time', () => {
    expect(describeTimestamp(String(now.getTime() / 1000), now)?.relative).toBe('刚刚')
  })

  it('returns null for garbage or out-of-range input', () => {
    expect(describeTimestamp('abc', now)).toBeNull()
    expect(describeTimestamp('99999999999', now)).toBeNull()
  })
})

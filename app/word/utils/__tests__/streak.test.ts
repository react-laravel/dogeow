import { describe, expect, it } from 'vitest'
import { formatProgressPercent, getCheckInStreak } from '../streak'
import type { CalendarDay } from '../../types'

const d = (date: string, checked = true): CalendarDay => ({
  date,
  checked,
  new_words_count: 0,
  review_words_count: 0,
})
const today = new Date(2026, 11, 4)

describe('getCheckInStreak', () => {
  it('counts consecutive days ending today', () => {
    expect(getCheckInStreak([d('2026-12-04'), d('2026-12-03'), d('2026-12-01')], today)).toBe(2)
  })
  it('counts from yesterday when today is not checked in yet', () => {
    expect(getCheckInStreak([d('2026-12-03'), d('2026-12-02')], today)).toBe(2)
  })
  it('is zero after a missed day and ignores unchecked entries', () => {
    expect(getCheckInStreak([d('2026-12-02'), d('2026-12-04', false)], today)).toBe(0)
  })
  it('crosses month boundaries', () => {
    expect(getCheckInStreak([d('2026-12-01'), d('2026-11-30')], new Date(2026, 11, 1))).toBe(2)
  })
})

describe('formatProgressPercent', () => {
  it.each([
    [0, '0%'],
    [0.41, '0.4%'],
    [5, '5%'],
    [9.96, '10%'],
    [42.6, '43%'],
  ])('%s → %s', (value, expected) => {
    expect(formatProgressPercent(value)).toBe(expected)
  })
})

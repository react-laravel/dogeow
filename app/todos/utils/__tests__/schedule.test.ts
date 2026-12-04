import { describe, expect, it } from 'vitest'
import { describeDueDate, getPriorityOption, parseQuickAdd, toDateKey } from '../schedule'

// 2026-12-04 是周五
const today = new Date(2026, 11, 4, 10, 0, 0)

describe('toDateKey', () => {
  it('formats local dates as YYYY-MM-DD', () => {
    expect(toDateKey(today)).toBe('2026-12-04')
  })
})

describe('describeDueDate', () => {
  it.each([
    ['2026-12-04', '今天', 'today'],
    ['2026-12-05', '明天', 'soon'],
    ['2026-12-03', '昨天', 'overdue'],
    ['2026-12-08', '周二', 'soon'],
    ['2026-12-20', '12月20日', 'later'],
    ['2027-01-15', '2027年1月15日', 'later'],
    ['2026-11-01', '11月1日', 'overdue'],
  ])('%s → %s (%s)', (date, label, tone) => {
    expect(describeDueDate(date, today)).toEqual({ label, tone })
  })
})

describe('parseQuickAdd', () => {
  it('returns the plain title when there are no tokens', () => {
    expect(parseQuickAdd('买牛奶', today)).toEqual({
      title: '买牛奶',
      due_date: null,
      priority: 0,
    })
  })

  it('parses relative dates and priority tokens anywhere', () => {
    expect(parseQuickAdd('交房租 明天 !高', today)).toEqual({
      title: '交房租',
      due_date: '2026-12-05',
      priority: 3,
    })
    expect(parseQuickAdd('!2 写周报 后天', today)).toMatchObject({
      title: '写周报',
      due_date: '2026-12-06',
      priority: 2,
    })
  })

  it('parses weekdays as the next occurrence including today', () => {
    expect(parseQuickAdd('开会 周五', today).due_date).toBe('2026-12-04')
    expect(parseQuickAdd('开会 周一', today).due_date).toBe('2026-12-07')
    expect(parseQuickAdd('开会 星期天', today).due_date).toBe('2026-12-06')
  })

  it('accepts full-width exclamation marks', () => {
    expect(parseQuickAdd('报税 ！低', today).priority).toBe(1)
  })

  it('does not strip keywords embedded in words', () => {
    expect(parseQuickAdd('今天的总结', today)).toEqual({
      title: '今天的总结',
      due_date: null,
      priority: 0,
    })
  })

  it('keeps the raw input as title when only tokens were typed', () => {
    expect(parseQuickAdd('明天', today)).toEqual({ title: '明天', due_date: null, priority: 0 })
  })
})

describe('getPriorityOption', () => {
  it('returns the label for a priority', () => {
    expect(getPriorityOption(3).label).toBe('高')
    expect(getPriorityOption(0).label).toBe('无')
  })
})

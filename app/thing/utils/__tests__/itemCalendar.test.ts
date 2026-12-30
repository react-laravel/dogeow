import { describe, expect, it } from 'vitest'
import { createItemFixture } from '../../__tests__/fixtures'
import { calendarDayKey, groupCalendarItems, itemAddedDate } from '../itemCalendar'

describe('物品日历', () => {
  it('将 Rust 的 Unix 秒和 Laravel 的 ISO 时间归到同一个本地日期', () => {
    const at = new Date(2024, 1, 29, 0, 0, 0, 125)
    const rust = createItemFixture({
      id: 1,
      created_at: (at.getTime() / 1000).toFixed(6),
      purchase_date: '2026-04-01',
    })
    const laravel = createItemFixture({ id: 2, created_at: at.toISOString() })

    const groups = groupCalendarItems([rust, laravel])
    expect(groups.years.get('2024')).toEqual([rust, laravel])
    expect(groups.months.get('2024-02')).toEqual([rust, laravel])
    expect(groups.days.get('2024-02-29')).toEqual([rust, laravel])
    expect(groups.years.has('2026')).toBe(false)
    expect(groups.newest).toEqual(at)
  })

  it('保留不同年份，并单独统计无添加日期的记录', () => {
    const earlier = createItemFixture({ created_at: '2023-12-31T23:59:59' })
    const later = createItemFixture({ id: 2, created_at: '2024-01-01T00:00:00' })
    const undated = createItemFixture({ id: 3, created_at: '' })

    const groups = groupCalendarItems([earlier, later, undated])
    expect([...groups.years.keys()]).toEqual(['2023', '2024'])
    expect(calendarDayKey(groups.newest!)).toBe('2024-01-01')
    expect(groups.undated).toBe(1)
    expect(itemAddedDate(null)).toBeNull()
    expect(itemAddedDate('unknown')).toBeNull()
  })
})

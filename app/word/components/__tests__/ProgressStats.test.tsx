import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { format, subDays } from 'date-fns'
import { ProgressStats } from '../ProgressStats'
import type { CalendarDay, WordStats } from '../../types'

const hooks = vi.hoisted(() => ({
  stats: { data: undefined as WordStats | null | undefined, isLoading: true },
  recent: { data: undefined as { calendar: CalendarDay[] } | undefined },
}))

vi.mock('../../hooks/useWord', () => ({
  useWordStats: () => hooks.stats,
  useLast365CheckInCalendar: () => hooks.recent,
}))

const day = (offset: number): CalendarDay => ({
  date: format(subDays(new Date(), offset), 'yyyy-MM-dd'),
  checked: true,
  new_words_count: 1,
  review_words_count: 0,
})

const baseStats: WordStats = {
  check_in_days: 30,
  learned_words_count: 150,
  total_words: 200,
  progress_percentage: 75,
  today_checked_in: true,
}

describe('ProgressStats', () => {
  beforeEach(() => {
    hooks.stats = { data: undefined, isLoading: true }
    hooks.recent = { data: undefined }
  })

  it('shows loading spinner when isLoading is true', () => {
    render(<ProgressStats />)
    expect(screen.getByRole('status')).toBeTruthy()
  })

  it('returns null when data is null', () => {
    hooks.stats = { data: null, isLoading: false }
    const { container } = render(<ProgressStats />)
    expect(container.innerHTML).toBe('')
  })

  it('labels every number and shows the current streak', () => {
    hooks.stats = { data: baseStats, isLoading: false }
    hooks.recent = { data: { calendar: [day(0), day(1), day(2), day(4)] } }
    render(<ProgressStats />)

    expect(screen.getByText('连续打卡').previousElementSibling).toHaveTextContent('3天')
    expect(screen.getByText('累计打卡').previousElementSibling).toHaveTextContent('30')
    expect(screen.getByText('已学单词').previousElementSibling).toHaveTextContent('150')
    expect(screen.getByText('当前词书进度 · 共 200 词')).toBeInTheDocument()
    expect(screen.getByText('75%')).toBeInTheDocument()
  })

  it('keeps yesterday’s streak and nudges when today is not done yet', () => {
    hooks.stats = { data: { ...baseStats, today_checked_in: false }, isLoading: false }
    hooks.recent = { data: { calendar: [day(1), day(2)] } }
    render(<ProgressStats />)

    expect(screen.getByText('连续打卡 · 今天还没学').previousElementSibling).toHaveTextContent(
      '2天'
    )
  })

  it('shows small progress with one decimal and a visible bar', () => {
    hooks.stats = {
      data: { ...baseStats, learned_words_count: 3, total_words: 728, progress_percentage: 0.41 },
      isLoading: false,
    }
    render(<ProgressStats />)

    expect(screen.getByText('0.4%')).toBeInTheDocument()
    const fill = screen.getByRole('progressbar', { name: '单词学习进度' }).firstElementChild
    expect(fill?.getAttribute('style')).toContain('2%')
  })

  it('does not render progress bar when total_words is 0', () => {
    hooks.stats = {
      data: { ...baseStats, total_words: 0, progress_percentage: 0 },
      isLoading: false,
    }
    render(<ProgressStats />)
    expect(screen.queryByRole('progressbar')).toBeFalsy()
  })

  it('clamps progress to 100%', () => {
    hooks.stats = { data: { ...baseStats, progress_percentage: 150 }, isLoading: false }
    render(<ProgressStats />)
    const fill = screen.getByRole('progressbar', { name: '单词学习进度' }).firstElementChild
    expect(fill?.getAttribute('style')).toContain('100%')
    expect(screen.getByText('100%')).toBeInTheDocument()
  })
})

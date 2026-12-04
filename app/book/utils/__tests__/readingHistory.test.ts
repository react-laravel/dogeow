import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  READING_HISTORY_STORAGE_KEY,
  getBookProgress,
  readReadingHistory,
  recordReadingProgress,
  sortByRecent,
  useReadingHistory,
} from '../readingHistory'

const base = {
  bookId: 'luxun',
  chapterId: '0-1',
  chapterTitle: '第1卷 · 一觉',
  chapterIndex: 1,
  chapterCount: 4,
  chapterProgress: 0.5,
}

describe('reading history', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('records the latest chapter per book with a timestamp', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    recordReadingProgress(base)
    vi.spyOn(Date, 'now').mockReturnValue(2000)
    recordReadingProgress({ ...base, chapterId: '0-2', chapterIndex: 2, chapterProgress: 3 })
    vi.restoreAllMocks()

    expect(readReadingHistory().luxun).toMatchObject({
      chapterId: '0-2',
      chapterIndex: 2,
      chapterProgress: 1,
      readAt: 2000,
    })
  })

  it('sorts books by most recently read', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    recordReadingProgress(base)
    vi.spyOn(Date, 'now').mockReturnValue(3000)
    recordReadingProgress({ ...base, bookId: 'biancheng' })
    vi.restoreAllMocks()

    expect(sortByRecent(readReadingHistory()).map(entry => entry.bookId)).toEqual([
      'biancheng',
      'luxun',
    ])
  })

  it('drops malformed entries and corrupt storage', () => {
    localStorage.setItem(
      READING_HISTORY_STORAGE_KEY,
      JSON.stringify({ ok: { ...base, readAt: 1 }, broken: { bookId: 'x' } })
    )
    expect(Object.keys(readReadingHistory())).toEqual(['ok'])
    localStorage.setItem(READING_HISTORY_STORAGE_KEY, '{nope')
    expect(readReadingHistory()).toEqual({})
  })

  it('computes whole-book progress from chapter position', () => {
    expect(getBookProgress({ ...base, readAt: 0 })).toBe(0.375)
    expect(getBookProgress({ ...base, chapterCount: 0, readAt: 0 })).toBe(0)
  })

  it('notifies subscribers when progress is recorded', () => {
    const { result } = renderHook(() => useReadingHistory())
    expect(result.current).toEqual({})
    act(() => recordReadingProgress(base))
    expect(result.current.luxun?.chapterTitle).toBe('第1卷 · 一觉')
  })
})

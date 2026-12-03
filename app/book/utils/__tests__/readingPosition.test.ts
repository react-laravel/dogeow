import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getSavedReadingPosition,
  getSavedScrollPosition,
  getScrollProgress,
  restoreReadingPosition,
  saveScrollPosition,
} from '../scroll'

function makeScrollContainer(scrollHeight: number, clientHeight: number): HTMLDivElement {
  const el = document.createElement('div')
  el.setAttribute('data-scroll-container', '')
  Object.defineProperty(el, 'scrollHeight', { value: scrollHeight, configurable: true })
  Object.defineProperty(el, 'clientHeight', { value: clientHeight, configurable: true })
  document.body.appendChild(el)
  return el
}

describe('reading position storage', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  it('persists scrollTop and pairIndex per chapter in localStorage', () => {
    saveScrollPosition('book-a', '0-1', 640, 7)
    expect(getSavedReadingPosition('book-a', '0-1')).toEqual({ scrollTop: 640, pairIndex: 7 })
    expect(getSavedScrollPosition('book-a', '0-1')).toBe(640)
    expect(getSavedReadingPosition('book-a', '0-2')).toBeNull()
    expect(getSavedReadingPosition('book-b', '0-1')).toBeNull()
  })

  it('keeps only the most recent 50 chapters', () => {
    const now = vi.spyOn(Date, 'now')
    for (let i = 0; i < 55; i++) {
      now.mockReturnValue(1000 + i)
      saveScrollPosition('book-a', i, i * 10)
    }
    now.mockRestore()
    const stored = JSON.parse(localStorage.getItem('dogeow-book-scroll:book-a') ?? '{}')
    expect(Object.keys(stored)).toHaveLength(50)
    expect(getSavedReadingPosition('book-a', 0)).toBeNull()
    expect(getSavedReadingPosition('book-a', 54)?.scrollTop).toBe(540)
  })

  it('falls back to legacy sessionStorage positions', () => {
    sessionStorage.setItem('dogeow-book-scroll:book-a:3', '420')
    expect(getSavedReadingPosition('book-a', 3)).toEqual({ scrollTop: 420, pairIndex: null })
  })

  it('ignores corrupt storage', () => {
    localStorage.setItem('dogeow-book-scroll:book-a', '{oops')
    expect(getSavedReadingPosition('book-a', 1)).toBeNull()
  })
})

describe('getScrollProgress', () => {
  it('returns the clamped scroll ratio', () => {
    const el = makeScrollContainer(1400, 400)
    el.scrollTop = 250
    expect(getScrollProgress(el)).toBe(0.25)
    el.remove()
  })

  it('treats content shorter than the viewport as fully read', () => {
    const el = makeScrollContainer(300, 400)
    expect(getScrollProgress(el)).toBe(1)
    el.remove()
  })
})

describe('restoreReadingPosition', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('waits for the saved paragraph to render, then restores scrollTop', () => {
    const el = makeScrollContainer(3000, 600)
    el.getBoundingClientRect = () =>
      ({ top: 0, bottom: 600, left: 0, right: 300, width: 300, height: 600 }) as DOMRect
    const onComplete = vi.fn()

    restoreReadingPosition(el, { scrollTop: 900, pairIndex: 4 }, onComplete)
    vi.advanceTimersByTime(40)
    expect(onComplete).not.toHaveBeenCalled()

    const pair = document.createElement('p')
    pair.setAttribute('data-pair-index', '4')
    // After scrolling to 900 the paragraph sits at the reading anchor (28% of 600px).
    pair.getBoundingClientRect = () =>
      ({ top: 150, bottom: 186, left: 0, right: 300, width: 300, height: 36 }) as DOMRect
    el.appendChild(pair)
    vi.advanceTimersByTime(40)

    expect(el.scrollTop).toBe(900)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('can be cancelled before it runs', () => {
    const el = makeScrollContainer(3000, 600)
    const onComplete = vi.fn()
    const cancel = restoreReadingPosition(el, { scrollTop: 500, pairIndex: null }, onComplete)
    cancel()
    vi.advanceTimersByTime(100)
    expect(el.scrollTop).toBe(0)
    expect(onComplete).not.toHaveBeenCalled()
  })
})

import { fireEvent, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { shouldToggleReaderChrome, useChapterKeyboardNav } from '../useReaderShortcuts'

describe('shouldToggleReaderChrome', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    window.getSelection()?.removeAllRanges()
  })

  it('toggles on a plain tap on the text', () => {
    const p = document.createElement('p')
    document.body.appendChild(p)
    expect(shouldToggleReaderChrome(p, false)).toBe(true)
  })

  it('ignores taps on controls and opted-out areas', () => {
    document.body.innerHTML =
      '<button><span id="icon"></span></button><nav data-reader-ignore-tap><p id="inside"></p></nav>'
    expect(shouldToggleReaderChrome(document.getElementById('icon'), false)).toBe(false)
    expect(shouldToggleReaderChrome(document.getElementById('inside'), false)).toBe(false)
  })

  it('ignores the tap that ends or dismisses a text selection', () => {
    const p = document.createElement('p')
    document.body.appendChild(p)
    expect(shouldToggleReaderChrome(p, true)).toBe(false)
    expect(shouldToggleReaderChrome(null, false)).toBe(false)
  })
})

describe('useChapterKeyboardNav', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('switches chapters with the left and right arrow keys', () => {
    const onPrev = vi.fn()
    const onNext = vi.fn()
    renderHook(() => useChapterKeyboardNav(onPrev, onNext))
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(onPrev).toHaveBeenCalledTimes(1)
  })

  it('leaves typing, modifier shortcuts and missing chapters alone', () => {
    const onNext = vi.fn()
    renderHook(() => useChapterKeyboardNav(undefined, onNext))
    const input = document.createElement('input')
    document.body.appendChild(input)
    fireEvent.keyDown(input, { key: 'ArrowRight' })
    fireEvent.keyDown(window, { key: 'ArrowRight', metaKey: true })
    expect(() => fireEvent.keyDown(window, { key: 'ArrowLeft' })).not.toThrow()
    expect(onNext).not.toHaveBeenCalled()
  })
})

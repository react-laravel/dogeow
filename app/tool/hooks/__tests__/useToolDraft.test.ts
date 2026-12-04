import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useToolDraft, readDraft, writeDraft, draftKey } from '../useToolDraft'

describe('useToolDraft', () => {
  beforeEach(() => {
    sessionStorage.clear()
    localStorage.clear()
  })

  it('keeps the value across remounts via sessionStorage', () => {
    const first = renderHook(() => useToolDraft('demo', ''))
    act(() => first.result.current[1]('hello'))
    first.unmount()
    const { result } = renderHook(() => useToolDraft('demo', ''))
    expect(result.current[0]).toBe('hello')
    expect(sessionStorage.getItem(draftKey('demo'))).toBe('"hello"')
  })

  it('can persist preferences in localStorage', () => {
    const { result } = renderHook(() => useToolDraft('pref', 1, 'local'))
    act(() => result.current[1](2))
    expect(readDraft('pref', 0, 'local')).toBe(2)
    expect(sessionStorage.getItem(draftKey('pref'))).toBeNull()
  })

  it('falls back on corrupt data', () => {
    sessionStorage.setItem(draftKey('bad'), '{not json')
    expect(readDraft('bad', 'fallback')).toBe('fallback')
    writeDraft('ok', { a: 1 })
    expect(readDraft('ok', null)).toEqual({ a: 1 })
  })
})

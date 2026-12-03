import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useNoteAutosave } from '../useNoteAutosave'

describe('useNoteAutosave', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('saves after the user stops typing for the delay', () => {
    const onSave = vi.fn()
    renderHook(() =>
      useNoteAutosave({ enabled: true, isDirty: true, changeVersion: 1, onSave, delay: 1000 })
    )
    vi.advanceTimersByTime(999)
    expect(onSave).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('restarts the timer on every change', () => {
    const onSave = vi.fn()
    const { rerender } = renderHook(
      ({ version }) =>
        useNoteAutosave({
          enabled: true,
          isDirty: true,
          changeVersion: version,
          onSave,
          delay: 1000,
        }),
      { initialProps: { version: 1 } }
    )
    vi.advanceTimersByTime(800)
    rerender({ version: 2 })
    vi.advanceTimersByTime(800)
    expect(onSave).not.toHaveBeenCalled()
    vi.advanceTimersByTime(200)
    expect(onSave).toHaveBeenCalledTimes(1)
  })

  it('does nothing when disabled or clean', () => {
    const onSave = vi.fn()
    const { rerender } = renderHook(
      ({ enabled, isDirty }) =>
        useNoteAutosave({ enabled, isDirty, changeVersion: 1, onSave, delay: 1000 }),
      { initialProps: { enabled: false, isDirty: true } }
    )
    vi.advanceTimersByTime(5000)
    rerender({ enabled: true, isDirty: false })
    vi.advanceTimersByTime(5000)
    expect(onSave).not.toHaveBeenCalled()
  })

  it('always calls the latest onSave callback', () => {
    const first = vi.fn()
    const second = vi.fn()
    const { rerender } = renderHook(
      ({ onSave }) =>
        useNoteAutosave({ enabled: true, isDirty: true, changeVersion: 1, onSave, delay: 1000 }),
      { initialProps: { onSave: first } }
    )
    rerender({ onSave: second })
    vi.advanceTimersByTime(1000)
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledTimes(1)
  })
})

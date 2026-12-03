import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useUnsavedChangesGuard } from '../useUnsavedChangesGuard'
import { useEditorStore } from '../../store/editorStore'

describe('useUnsavedChangesGuard', () => {
  beforeEach(() => {
    useEditorStore.setState({ isDirty: false, saveDraft: undefined })
  })

  it('syncs dirty state and save callback to the editor store', () => {
    const saveDraft = vi.fn(async () => {})
    const { rerender, unmount } = renderHook(
      ({ dirty }) => useUnsavedChangesGuard(dirty, saveDraft),
      {
        initialProps: { dirty: true },
      }
    )
    expect(useEditorStore.getState().isDirty).toBe(true)
    expect(useEditorStore.getState().saveDraft).toBe(saveDraft)

    rerender({ dirty: false })
    expect(useEditorStore.getState().isDirty).toBe(false)

    rerender({ dirty: true })
    unmount()
    expect(useEditorStore.getState().isDirty).toBe(false)
    expect(useEditorStore.getState().saveDraft).toBeUndefined()
  })

  it('blocks page unload only while there are unsaved changes', () => {
    const { rerender } = renderHook(({ dirty }) => useUnsavedChangesGuard(dirty), {
      initialProps: { dirty: true },
    })
    const dirtyEvent = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(dirtyEvent)
    expect(dirtyEvent.defaultPrevented).toBe(true)

    rerender({ dirty: false })
    const cleanEvent = new Event('beforeunload', { cancelable: true })
    window.dispatchEvent(cleanEvent)
    expect(cleanEvent.defaultPrevented).toBe(false)
  })
})

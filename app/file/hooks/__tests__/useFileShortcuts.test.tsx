import { act, fireEvent, render, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { FILE_SEARCH_INPUT_ID, useFileShortcuts } from '../useFileShortcuts'
import useFileStore from '../../store/useFileStore'
import useFileActionStore from '../../store/useFileActionStore'
import type { CloudFile } from '../../types'

const make = (id: number): CloudFile => ({
  id,
  name: `文件${id}`,
  original_name: null,
  path: '',
  mime_type: 'text/plain',
  extension: 'txt',
  size: 1,
  parent_id: null,
  user_id: 1,
  is_folder: false,
  description: null,
  created_at: '',
  updated_at: '',
  type: 'document',
})
const files = [make(1), make(2)]

afterEach(() => {
  act(() => {
    useFileStore.setState({ selectedFiles: [] })
    useFileActionStore.setState({ deleteTargets: null, editTarget: null })
  })
  document.body.innerHTML = ''
})

describe('useFileShortcuts', () => {
  it('selects all with Ctrl/Cmd+A and clears with Escape', () => {
    renderHook(() => useFileShortcuts(files))

    fireEvent.keyDown(window, { key: 'a', metaKey: true })
    expect(useFileStore.getState().selectedFiles).toEqual([1, 2])

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(useFileStore.getState().selectedFiles).toEqual([])
  })

  it('asks to delete the selection with Delete and renames a single item with F2', () => {
    useFileStore.setState({ selectedFiles: [2] })
    renderHook(() => useFileShortcuts(files))

    fireEvent.keyDown(window, { key: 'Delete' })
    expect(useFileActionStore.getState().deleteTargets?.map(f => f.id)).toEqual([2])

    fireEvent.keyDown(window, { key: 'F2' })
    expect(useFileActionStore.getState().editTarget?.id).toBe(2)
  })

  it('focuses the search box with /', () => {
    const { getByRole } = render(<input id={FILE_SEARCH_INPUT_ID} aria-label="搜索" />)
    renderHook(() => useFileShortcuts(files))

    fireEvent.keyDown(window, { key: '/' })
    expect(getByRole('textbox', { name: '搜索' })).toHaveFocus()
  })

  it('ignores shortcuts while typing or when a dialog is open', () => {
    useFileStore.setState({ selectedFiles: [1] })
    const { getByRole } = render(<input aria-label="名称" />)
    renderHook(() => useFileShortcuts(files))

    fireEvent.keyDown(getByRole('textbox', { name: '名称' }), { key: 'Backspace' })
    expect(useFileActionStore.getState().deleteTargets).toBeNull()

    const dialog = document.createElement('div')
    dialog.setAttribute('role', 'dialog')
    document.body.appendChild(dialog)
    fireEvent.keyDown(window, { key: 'Delete' })
    expect(useFileActionStore.getState().deleteTargets).toBeNull()
  })
})

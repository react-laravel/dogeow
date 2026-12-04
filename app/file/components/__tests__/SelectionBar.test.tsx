import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SelectionBar from '../SelectionBar'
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
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  type: 'document',
})

const files = [make(1), make(2), make(3)]

afterEach(() => {
  act(() => {
    useFileStore.setState({ selectedFiles: [] })
    useFileActionStore.setState({ deleteTargets: null, moveTargets: null })
  })
})

describe('SelectionBar', () => {
  it('is hidden without a selection', () => {
    const { container } = render(<SelectionBar files={files} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('opens batch move and delete for the selected items', () => {
    useFileStore.setState({ selectedFiles: [1, 3] })
    render(<SelectionBar files={files} />)

    expect(screen.getByText('已选 2 项')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /移动/ }))
    expect(useFileActionStore.getState().moveTargets?.map(f => f.id)).toEqual([1, 3])

    fireEvent.click(screen.getByRole('button', { name: /删除/ }))
    expect(useFileActionStore.getState().deleteTargets?.map(f => f.id)).toEqual([1, 3])
  })

  it('selects all, then clears the selection', () => {
    useFileStore.setState({ selectedFiles: [1] })
    render(<SelectionBar files={files} />)

    fireEvent.click(screen.getByRole('button', { name: /全选/ }))
    expect(useFileStore.getState().selectedFiles).toEqual([1, 2, 3])

    fireEvent.click(screen.getByRole('button', { name: '取消选择' }))
    expect(useFileStore.getState().selectedFiles).toEqual([])
  })
})

describe('SelectionBar download', () => {
  it('downloads only the selected files, not folders', async () => {
    const download = await import('../../utils/download')
    const spy = vi.spyOn(download, 'downloadFilesSequentially').mockResolvedValue()
    const folder = { ...make(9), is_folder: true, type: 'folder' as const }
    useFileStore.setState({ selectedFiles: [1, 9] })
    render(<SelectionBar files={[make(1), folder]} />)

    fireEvent.click(screen.getByRole('button', { name: '下载 1 个文件' }))
    expect(spy).toHaveBeenCalledWith([make(1)])
    spy.mockRestore()
  })

  it('hides download when only folders are selected', () => {
    const folder = { ...make(9), is_folder: true, type: 'folder' as const }
    useFileStore.setState({ selectedFiles: [9] })
    render(<SelectionBar files={[folder]} />)
    expect(screen.queryByRole('button', { name: /下载/ })).not.toBeInTheDocument()
  })
})

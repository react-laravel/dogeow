import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FileDropZone from '../FileDropZone'
import useFileStore from '../../store/useFileStore'
import useUploadStore from '../../store/useUploadStore'

vi.mock('swr', () => ({ mutate: vi.fn() }))

afterEach(() => {
  act(() => {
    useUploadStore.setState({ tasks: [] })
    useFileStore.setState({ currentFolderId: null })
  })
})

const fileTransfer = (files: File[]) => ({ types: ['Files'], files, dropEffect: 'none' })

describe('FileDropZone', () => {
  it('shows an overlay while dragging files in and uploads them on drop', () => {
    const enqueue = vi.fn()
    useUploadStore.setState({ enqueue })
    useFileStore.setState({ currentFolderId: 3 })
    render(
      <FileDropZone>
        <p>内容</p>
      </FileDropZone>
    )
    const zone = screen.getByTestId('file-drop-zone')
    const file = new File(['x'], 'a.txt', { type: 'text/plain' })

    fireEvent.dragEnter(zone, { dataTransfer: fileTransfer([file]) })
    expect(screen.getByText('松开即可上传到当前文件夹')).toBeInTheDocument()

    fireEvent.drop(zone, { dataTransfer: fileTransfer([file]) })
    expect(enqueue).toHaveBeenCalledWith([file], 3)
    expect(screen.queryByText('松开即可上传到当前文件夹')).not.toBeInTheDocument()
  })

  it('ignores in-app drags used for moving items', () => {
    render(
      <FileDropZone>
        <p>内容</p>
      </FileDropZone>
    )
    fireEvent.dragEnter(screen.getByTestId('file-drop-zone'), {
      dataTransfer: { types: ['text/plain'], files: [] },
    })
    expect(screen.queryByText('松开即可上传到当前文件夹')).not.toBeInTheDocument()
  })
})

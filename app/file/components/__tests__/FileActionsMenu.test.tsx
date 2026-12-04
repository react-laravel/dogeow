import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FileActionsMenu } from '../FileActionsMenu'
import useFileStore from '../../store/useFileStore'
import type { CloudFile } from '../../types'

vi.mock('@/lib/api', () => ({ API_URL: 'http://localhost:8000' }))

const file: CloudFile = {
  id: 5,
  name: 'cover',
  original_name: 'cover.png',
  path: '',
  mime_type: 'image/png',
  extension: 'png',
  size: 1,
  parent_id: 3,
  user_id: 1,
  is_folder: false,
  description: null,
  created_at: '',
  updated_at: '',
  type: 'image',
}

const openMenu = () => {
  const trigger = screen.getByRole('button', { name: 'cover 的更多操作' })
  fireEvent.pointerDown(trigger, { button: 0, ctrlKey: false, pointerType: 'mouse' })
}

afterEach(() => {
  act(() => useFileStore.setState({ currentFolderId: null, searchQuery: '' }))
})

describe('FileActionsMenu', () => {
  it('jumps to the containing folder of a search result and clears the search', async () => {
    useFileStore.setState({ currentFolderId: null, searchQuery: 'cover' })
    render(<FileActionsMenu file={file} />)
    openMenu()

    fireEvent.click(await screen.findByRole('menuitem', { name: '打开所在文件夹' }))
    expect(useFileStore.getState().currentFolderId).toBe(3)
    expect(useFileStore.getState().searchQuery).toBe('')
  })

  it('hides the jump action for items already in the current folder', async () => {
    useFileStore.setState({ currentFolderId: 3 })
    render(<FileActionsMenu file={file} />)
    openMenu()

    expect(await screen.findByRole('menuitem', { name: '重命名' })).toBeInTheDocument()
    expect(screen.queryByRole('menuitem', { name: '打开所在文件夹' })).not.toBeInTheDocument()
  })
})

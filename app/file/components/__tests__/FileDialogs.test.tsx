import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FileDialogs from '../FileDialogs'
import useFileActionStore from '../../store/useFileActionStore'
import type { CloudFile } from '../../types'

vi.mock('swr', () => ({
  default: () => ({ data: [], isLoading: false }),
  useSWRConfig: () => ({ mutate: vi.fn() }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/lib/api', () => ({
  API_URL: 'http://localhost:8000',
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  del: vi.fn().mockResolvedValue({}),
  handleApiError: vi.fn(),
  apiRequest: vi.fn().mockResolvedValue({ type: 'text', content: '你好' }),
}))

const make = (id: number, is_folder = false): CloudFile => ({
  id,
  name: `项目${id}`,
  original_name: null,
  path: '',
  mime_type: 'text/plain',
  extension: 'txt',
  size: 1,
  parent_id: null,
  user_id: 1,
  is_folder,
  description: null,
  created_at: '',
  updated_at: '',
  type: is_folder ? 'folder' : 'document',
})

afterEach(() => {
  act(() =>
    useFileActionStore.setState({
      previewTarget: null,
      editTarget: null,
      deleteTargets: null,
      moveTargets: null,
    })
  )
})

describe('FileDialogs', () => {
  it('asks for confirmation before deleting and warns about folder contents', async () => {
    const { del } = await import('@/lib/api')
    render(<FileDialogs files={[]} />)

    act(() => useFileActionStore.getState().requestDelete([make(1), make(2, true)]))

    expect(screen.getByText('删除 2 个项目？')).toBeInTheDocument()
    expect(screen.getByText(/文件夹内的所有内容也会一起删除/)).toBeInTheDocument()
    expect(del).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '删除' }))
    await waitFor(() => expect(del).toHaveBeenCalledTimes(2))
    expect(del).toHaveBeenCalledWith('/cloud/files/1')
    expect(del).toHaveBeenCalledWith('/cloud/files/2')
  })

  it('previews a file and steps to the next one', async () => {
    const files = [make(1), make(2)]
    render(<FileDialogs files={files} />)

    act(() => useFileActionStore.getState().openPreview(files[0]))
    expect(await screen.findByText('你好')).toBeInTheDocument()
    expect(screen.getByText('1 / 2')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: '下一个文件' }))
    expect(useFileActionStore.getState().previewTarget?.id).toBe(2)
    expect(await screen.findByText('2 / 2')).toBeInTheDocument()
  })

  it('opens the rename dialog prefilled with the file name', async () => {
    render(<FileDialogs files={[]} />)
    act(() => useFileActionStore.getState().openEdit(make(7)))
    expect(await screen.findByDisplayValue('项目7')).toBeInTheDocument()
  })
})

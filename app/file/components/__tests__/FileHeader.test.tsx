import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FileHeader from '../FileHeader'
import useFileStore from '../../store/useFileStore'
import useUploadStore from '../../store/useUploadStore'

vi.mock('swr', () => ({ useSWRConfig: () => ({ mutate: vi.fn() }), mutate: vi.fn() }))
vi.mock('swr/mutation', () => ({
  default: (url: string, fetcher: (u: string, o: { arg: unknown }) => Promise<unknown>) => ({
    trigger: (arg: unknown) => fetcher(url, { arg }),
    isMutating: false,
  }),
}))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('@/lib/api', () => ({
  API_URL: 'http://localhost:8000',
  post: vi.fn().mockResolvedValue({}),
  patch: vi.fn(),
  del: vi.fn(),
  handleApiError: vi.fn(),
}))

afterEach(() => {
  act(() => {
    useFileStore.setState({ searchQuery: '', sortField: 'created_at', sortDirection: 'desc' })
    useUploadStore.setState({ tasks: [] })
  })
})

describe('FileHeader', () => {
  it('creates a folder when pressing Enter in the name field', async () => {
    const { post } = await import('@/lib/api')
    render(<FileHeader />)

    fireEvent.click(screen.getByRole('button', { name: /新建/ }))
    const input = await screen.findByLabelText('文件夹名称 *')
    fireEvent.change(input, { target: { value: '旅行照片' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() =>
      expect(post).toHaveBeenCalledWith('/cloud/folders', {
        name: '旅行照片',
        parent_id: null,
        description: '',
      })
    )
  })

  it('clears the search with the clear button', () => {
    useFileStore.setState({ searchQuery: 'abc' })
    render(<FileHeader />)
    fireEvent.click(screen.getByRole('button', { name: '清除搜索' }))
    expect(useFileStore.getState().searchQuery).toBe('')
  })

  it('queues selected files for upload into the current folder', () => {
    const enqueue = vi.fn()
    useUploadStore.setState({ enqueue })
    useFileStore.setState({ currentFolderId: 9 })
    render(<FileHeader />)

    const file = new File(['x'], 'a.txt', { type: 'text/plain' })
    fireEvent.change(screen.getByLabelText('上传文件', { selector: 'input' }), {
      target: { files: [file] },
    })
    expect(enqueue).toHaveBeenCalledWith([file], 9)
    act(() => useFileStore.setState({ currentFolderId: null }))
  })
})

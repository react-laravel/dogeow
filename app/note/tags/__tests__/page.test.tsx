import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SWRConfig } from 'swr'
import NoteTags from '../page'

const { mockGet, mockPut, mockDel } = vi.hoisted(() => ({
  mockGet: vi.fn(),
  mockPut: vi.fn(),
  mockDel: vi.fn(),
}))

vi.mock('@/lib/api', () => ({ get: mockGet, put: mockPut, del: mockDel }))
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock('../components/AddTagDialog', () => ({ default: () => null }))
vi.mock('@/components/ui/DeleteConfirmationDialog', () => ({
  DeleteConfirmationDialog: () => null,
}))
vi.mock('@/components/layout', () => ({
  PageContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PageTitle: ({ children }: { children: React.ReactNode }) => <h1>{children}</h1>,
}))

const renderPage = () =>
  render(
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      <NoteTags />
    </SWRConfig>
  )

describe('NoteTags page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGet.mockResolvedValue([
      { id: 1, name: '前端', color: '#112233', created_at: '', updated_at: '' },
    ])
    mockPut.mockResolvedValue({})
  })

  it('links each tag to the filtered note list', async () => {
    renderPage()
    expect(await screen.findByRole('link', { name: '查看标签 前端 的笔记' })).toHaveAttribute(
      'href',
      '/note?tag=1'
    )
  })

  it('renames a tag inline', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(await screen.findByRole('button', { name: '编辑标签 前端' }))

    const input = screen.getByLabelText('标签名称')
    expect(input).toHaveValue('前端')
    expect(screen.getByLabelText('标签颜色')).toHaveValue('#112233')

    await user.clear(input)
    await user.type(input, '前端开发{Enter}')

    await waitFor(() =>
      expect(mockPut).toHaveBeenCalledWith('/notes/tags/1', { name: '前端开发', color: '#112233' })
    )
    await waitFor(() => expect(screen.queryByLabelText('标签名称')).not.toBeInTheDocument())
  })

  it('cancels editing with Escape without saving', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.click(await screen.findByRole('button', { name: '编辑标签 前端' }))
    await user.type(screen.getByLabelText('标签名称'), '{Escape}')
    expect(screen.queryByLabelText('标签名称')).not.toBeInTheDocument()
    expect(mockPut).not.toHaveBeenCalled()
  })
})

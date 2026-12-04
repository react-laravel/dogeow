import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { NavItem } from '@/app/nav/types'
import NavCardActions from '../NavCardActions'

const { mockToast } = vi.hoisted(() => ({
  mockToast: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('sonner', () => ({ toast: mockToast }))

const item: NavItem = {
  id: 1,
  nav_category_id: 1,
  name: 'GitHub',
  url: 'https://github.com',
  icon: null,
  description: null,
  sort_order: 0,
  is_visible: true,
  is_new_window: true,
  clicks: 0,
  created_at: '',
  updated_at: '',
  deleted_at: null,
}

describe('NavCardActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('copies the site link to the clipboard', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    render(<NavCardActions item={item} deleteItem={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'GitHub 的更多操作' }))
    await user.click(await screen.findByRole('menuitem', { name: '复制链接' }))

    await waitFor(() => expect(writeText).toHaveBeenCalledWith('https://github.com'))
    expect(mockToast.success).toHaveBeenCalledWith('链接已复制')
  })

  it('shows an error toast when copying fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('denied'))
    render(<NavCardActions item={item} deleteItem={vi.fn()} />)

    await user.click(screen.getByRole('button', { name: 'GitHub 的更多操作' }))
    await user.click(await screen.findByRole('menuitem', { name: '复制链接' }))

    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('复制失败，请长按链接手动复制')
    )
  })
})

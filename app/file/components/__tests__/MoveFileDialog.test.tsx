import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MoveFileDialog } from '../MoveFileDialog'
import type { CloudFile } from '../../types'

vi.mock('swr', () => ({
  default: () => ({
    data: [
      { id: 10, name: '照片', children: [{ id: 11, name: '旅行', children: [] }] },
      { id: 20, name: '文档', children: [] },
    ],
    isLoading: false,
  }),
}))
vi.mock('@/lib/api', () => ({ get: vi.fn() }))

const folder: CloudFile = {
  id: 10,
  name: '照片',
  original_name: null,
  path: '',
  mime_type: null,
  extension: null,
  size: 0,
  parent_id: null,
  user_id: 1,
  is_folder: true,
  description: null,
  created_at: '',
  updated_at: '',
  type: 'folder',
}

describe('MoveFileDialog', () => {
  it('prevents moving a folder into itself or its children', () => {
    render(
      <MoveFileDialog files={[folder]} isMoving={false} onConfirm={vi.fn()} onClose={vi.fn()} />
    )

    expect(screen.getByRole('option', { name: '照片' })).toBeDisabled()
    expect(screen.getByRole('option', { name: '旅行' })).toBeDisabled()
    expect(screen.getByRole('option', { name: '文档' })).toBeEnabled()
  })

  it('requires a different target folder and confirms with its id', () => {
    const onConfirm = vi.fn()
    render(
      <MoveFileDialog files={[folder]} isMoving={false} onConfirm={onConfirm} onClose={vi.fn()} />
    )
    const confirm = screen.getByRole('button', { name: '移动到此处' })
    expect(confirm).toBeDisabled()

    // 已经在主目录中，移到主目录没有意义
    fireEvent.click(screen.getByRole('option', { name: '主目录' }))
    expect(confirm).toBeDisabled()

    fireEvent.click(screen.getByRole('option', { name: '文档' }))
    expect(screen.getByRole('option', { name: '文档' })).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(confirm)
    expect(onConfirm).toHaveBeenCalledWith(20)
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import StorageSummary from '../StorageSummary'

const swr = vi.hoisted(() => ({ data: undefined as unknown }))
vi.mock('swr', () => ({ default: () => ({ data: swr.data }) }))
vi.mock('@/lib/api', () => ({ get: vi.fn() }))

describe('StorageSummary', () => {
  it('renders nothing until statistics load', () => {
    swr.data = undefined
    const { container } = render(<StorageSummary />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows file count and used space with a per-type breakdown', () => {
    swr.data = {
      total_size: 2048,
      human_readable_size: '2 KB',
      file_count: 3,
      folder_count: 1,
      files_by_type: [
        { file_type: '图片', count: 2, total_size: 1024 },
        { file_type: '文档', count: 1, total_size: 1024 },
      ],
    }
    render(<StorageSummary />)

    const summary = screen.getByLabelText('共 3 个文件，1 个文件夹，已用 2 KB')
    expect(summary).toHaveTextContent('3 个文件')
    expect(summary).toHaveTextContent('已用 2 KB')
    expect(summary).toHaveAttribute('title', '图片 2 个，1 KB\n文档 1 个，1 KB')
  })
})

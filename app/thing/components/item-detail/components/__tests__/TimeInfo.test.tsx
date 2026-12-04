import { createItemFixture } from '@/app/thing/__tests__/fixtures'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TimeInfo } from '../TimeInfo'

describe('TimeInfo', () => {
  it('天数徽章跟随各自的行，而不是靠百分比定位', () => {
    const item = createItemFixture({
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-11T00:00:00Z',
      expiry_date: '2026-01-31',
    })
    const { container } = render(<TimeInfo item={item} />)

    expect(screen.getByText('过期日期')).toBeInTheDocument()
    expect(screen.getByText('30天')).toBeInTheDocument()
    expect(screen.getByText('10天')).toBeInTheDocument()
    expect(container.querySelector('[style*="top"]')).toBeNull()
  })

  it('没有过期日期时只显示创建和更新时间', () => {
    render(<TimeInfo item={createItemFixture({ expiry_date: null })} />)
    expect(screen.queryByText('过期日期')).not.toBeInTheDocument()
    expect(screen.getByText('创建时间')).toBeInTheDocument()
    expect(screen.getByText('更新时间')).toBeInTheDocument()
  })
})

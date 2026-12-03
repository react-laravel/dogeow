import { createItemFixture } from '@/app/thing/__tests__/fixtures'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LocationSummary } from '../LocationSummary'

describe('LocationSummary', () => {
  it('显示完整的区域 › 房间 › 位置路径', () => {
    const item = createItemFixture({
      spot: {
        id: 3,
        name: '抽屉',
        room_id: 2,
        room: { id: 2, name: '卧室', area_id: 1, area: { id: 1, name: '家' } },
      } as never,
    })
    render(<LocationSummary item={item} />)
    expect(screen.getByText('家 › 卧室 › 抽屉')).toBeInTheDocument()
  })

  it('没有位置时显示未指定', () => {
    render(<LocationSummary item={createItemFixture({ spot: undefined })} />)
    expect(screen.getByText('未指定')).toBeInTheDocument()
  })
})

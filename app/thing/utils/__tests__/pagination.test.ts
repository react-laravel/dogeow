import { describe, expect, it } from 'vitest'
import { getPageWindow } from '../pagination'
import { assertPaginatedItemsResponse } from '../../contracts'

describe('getPageWindow', () => {
  it('页数少时全部显示', () => {
    expect(getPageWindow(1, 3)).toEqual([1, 2, 3])
  })

  it('页数多时折叠为省略号', () => {
    expect(getPageWindow(10, 20)).toEqual([1, 'ellipsis-start', 9, 10, 11, 'ellipsis-end', 20])
  })

  it('无页数时返回空', () => {
    expect(getPageWindow(1, 0)).toEqual([])
  })
})

describe('assertPaginatedItemsResponse', () => {
  it('兼容 Laravel 平铺分页器', () => {
    const result = assertPaginatedItemsResponse({
      data: [],
      current_page: 2,
      last_page: 5,
      per_page: 10,
      total: 42,
    })
    expect(result.meta).toMatchObject({ current_page: 2, last_page: 5, total: 42 })
  })
})

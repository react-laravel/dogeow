import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockPost = vi.fn()
const mockPut = vi.fn()
const mockGet = vi.fn()
const mockApiRequest = vi.fn()

vi.mock('@/lib/api', () => ({
  post: (...args: unknown[]) => mockPost(...args),
  put: (...args: unknown[]) => mockPut(...args),
  get: (...args: unknown[]) => mockGet(...args),
  del: vi.fn(),
  apiRequest: (...args: unknown[]) => mockApiRequest(...args),
}))

import { createItem, getAllCategories, getItem, getItems, updateItem } from '../api'

describe('nav api', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('unwraps the item from the create response', async () => {
    mockPost.mockResolvedValue({ message: 'ok', item: { id: 9, name: 'New' } })
    await expect(createItem({ name: 'New' })).resolves.toEqual({ id: 9, name: 'New' })
  })

  it('unwraps the item from the update response', async () => {
    mockPut.mockResolvedValue({ message: 'ok', item: { id: 9, name: 'Renamed' } })
    await expect(updateItem(9, { name: 'Renamed' })).resolves.toEqual({ id: 9, name: 'Renamed' })
    expect(mockPut).toHaveBeenCalledWith('/nav/items/9', { name: 'Renamed' })
  })

  it('builds the items query string', async () => {
    mockApiRequest.mockResolvedValue([])
    await getItems()
    expect(mockApiRequest).toHaveBeenLastCalledWith('/nav/items')
    await getItems(2, true)
    expect(mockApiRequest).toHaveBeenLastCalledWith('/nav/items?category_id=2&show_all=1')
  })

  it('fetches a single item by id', async () => {
    mockGet.mockResolvedValue({ id: 3 })
    await expect(getItem(3)).resolves.toEqual({ id: 3 })
    expect(mockGet).toHaveBeenCalledWith('/nav/items/3')
  })

  it('loads all categories from the admin-only route', async () => {
    mockApiRequest.mockResolvedValue([{ id: 1 }])
    await expect(getAllCategories()).resolves.toEqual([{ id: 1 }])
    expect(mockApiRequest).toHaveBeenCalledWith('/nav/categories/all', 'GET', undefined, {
      handleError: false,
    })
  })
})

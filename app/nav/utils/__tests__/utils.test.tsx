import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import type { NavItem } from '@/app/nav/types'
import { escapeRegExp, highlightText } from '../highlight'
import {
  countItemsByCategory,
  filterNavItems,
  getFrequentItems,
  parseCategoryParam,
  sortItemsByCategory,
} from '../filterItems'
import { cleanFetchedTitle, isHttpUrl, normalizeUrl } from '../url'
import { createSortAnnouncements } from '../dndAccessibility'

const makeItem = (overrides: Partial<NavItem> = {}): NavItem => ({
  id: 1,
  nav_category_id: 1,
  name: 'Item',
  url: 'https://example.com',
  icon: null,
  description: null,
  sort_order: 0,
  is_visible: true,
  is_new_window: true,
  clicks: 0,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  ...overrides,
})

describe('highlight', () => {
  it('escapes regex special characters', () => {
    expect(escapeRegExp('c++ (x)')).toBe('c\\+\\+ \\(x\\)')
  })

  it('does not throw for special characters and wraps the match', () => {
    const { container } = render(<p>{highlightText('Learn C++ today', 'c++')}</p>)
    expect(container.querySelector('mark')?.textContent).toBe('C++')
  })

  it('returns plain text for empty terms', () => {
    expect(highlightText('abc', '  ')).toBe('abc')
  })
})

describe('filterNavItems', () => {
  const items = [
    makeItem({ id: 1, nav_category_id: 1, name: 'GitHub', url: 'https://github.com' }),
    makeItem({ id: 2, nav_category_id: 2, name: 'MDN', url: 'https://developer.mozilla.org' }),
    makeItem({ id: 3, nav_category_id: 2, name: 'Vercel', description: '部署平台' }),
  ]

  it('filters by category when not searching', () => {
    expect(filterNavItems(items, 2, '').map(i => i.id)).toEqual([2, 3])
    expect(filterNavItems(items, 'all', '')).toHaveLength(3)
  })

  it('searches across all categories, including urls and descriptions', () => {
    expect(filterNavItems(items, 1, 'mozilla').map(i => i.id)).toEqual([2])
    expect(filterNavItems(items, 1, '部署').map(i => i.id)).toEqual([3])
  })

  it('orders items by category order, then sort_order', () => {
    const unsorted = [
      makeItem({ id: 1, nav_category_id: 2, sort_order: 1 }),
      makeItem({ id: 2, nav_category_id: 1, sort_order: 0 }),
      makeItem({ id: 3, nav_category_id: 2, sort_order: 0 }),
      makeItem({ id: 4, nav_category_id: 9, sort_order: 0 }),
    ]
    const categories = [{ id: 2 }, { id: 1 }] as unknown as Parameters<
      typeof sortItemsByCategory
    >[1]
    expect(sortItemsByCategory(unsorted, categories).map(i => i.id)).toEqual([3, 1, 2, 4])
  })

  it('counts items per category', () => {
    expect(countItemsByCategory(items)).toEqual({ 1: 1, 2: 2 })
  })

  it('parses the category query param', () => {
    expect(parseCategoryParam('3')).toBe(3)
    expect(parseCategoryParam(null)).toBe('all')
    expect(parseCategoryParam('abc')).toBe('all')
    expect(parseCategoryParam('-1')).toBe('all')
  })
})

describe('url helpers', () => {
  it('adds https:// when the scheme is missing', () => {
    expect(normalizeUrl(' github.com ')).toBe('https://github.com')
    expect(normalizeUrl('//cdn.example.com')).toBe('https://cdn.example.com')
    expect(normalizeUrl('http://a.com')).toBe('http://a.com')
    expect(normalizeUrl('')).toBe('')
  })

  it('detects http urls with a real host', () => {
    expect(isHttpUrl('https://github.com')).toBe(true)
    expect(isHttpUrl('https://localhost')).toBe(false)
    expect(isHttpUrl('ftp://a.com')).toBe(false)
    expect(isHttpUrl('not a url')).toBe(false)
  })

  it('cleans and truncates fetched titles', () => {
    expect(cleanFetchedTitle('  Hello \n  World ')).toBe('Hello World')
    expect(cleanFetchedTitle('x'.repeat(80))).toHaveLength(50)
  })
})

describe('getFrequentItems', () => {
  it('returns the most clicked items, skipping unclicked ones', () => {
    const items = [
      makeItem({ id: 1, clicks: 2 }),
      makeItem({ id: 2, clicks: 0 }),
      makeItem({ id: 3, clicks: 9 }),
      makeItem({ id: 4, clicks: 5 }),
    ]
    expect(getFrequentItems(items, 2).map(i => i.id)).toEqual([3, 4])
    expect(getFrequentItems(items).map(i => i.id)).toEqual([3, 4, 1])
  })
})

describe('createSortAnnouncements', () => {
  it('announces drag events in Chinese using item names', () => {
    const names: Record<number, string> = { 1: 'GitHub', 2: 'MDN' }
    const a = createSortAnnouncements(id => names[Number(id)])
    const active = { id: 1 } as never
    const over = { id: 2 } as never
    expect(a.onDragStart({ active })).toBe('已拿起“GitHub”')
    expect(a.onDragEnd({ active, over } as never)).toBe('“GitHub”已放到“MDN”的位置')
    expect(a.onDragCancel({ active, over: null } as never)).toBe('已取消拖动“GitHub”')
  })
})

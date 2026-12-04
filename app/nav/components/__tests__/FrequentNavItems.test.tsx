import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import type { NavItem } from '@/app/nav/types'
import { FrequentNavItems } from '../FrequentNavItems'

const mockRecordClick = vi.fn()

vi.mock('@/app/nav/stores/navStore', () => ({
  useNavStore: (selector: (state: { recordClick: typeof mockRecordClick }) => unknown) =>
    selector({ recordClick: mockRecordClick }),
}))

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
  clicks: 3,
  created_at: '',
  updated_at: '',
  deleted_at: null,
  ...overrides,
})

describe('FrequentNavItems', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRecordClick.mockResolvedValue(undefined)
  })

  it('renders nothing without items', () => {
    const { container } = render(<FrequentNavItems items={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('renders quick links and records clicks', () => {
    render(
      <FrequentNavItems items={[makeItem({ id: 7, name: 'GitHub', url: 'https://github.com' })]} />
    )
    expect(screen.getByRole('heading', { name: '最常访问' })).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'GitHub' })
    expect(link).toHaveAttribute('href', 'https://github.com')
    expect(link).toHaveAttribute('target', '_blank')
    fireEvent.click(link)
    expect(mockRecordClick).toHaveBeenCalledWith(7)
  })
})

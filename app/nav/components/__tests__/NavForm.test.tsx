import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRouter } from 'next/navigation'
import { NavForm } from '../NavForm'

const mockApiRequest = vi.fn()
const mockCreateItem = vi.fn()
const mockUpdateItem = vi.fn()
const mockFetchAllCategories = vi.fn()

vi.mock('@/lib/api', () => ({
  apiRequest: (...args: unknown[]) => mockApiRequest(...args),
}))

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (_key: string, fallback?: string) => fallback ?? _key }),
}))

vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    loading: vi.fn(() => 'toast-id'),
  }),
}))

vi.mock('@/components/ui/combobox', () => ({
  Combobox: ({
    value,
    options,
  }: {
    value: string
    options: { value: string; label: string }[]
  }) => (
    <div data-testid="category-combobox">
      {options.find(option => option.value === value)?.label ?? '未选择'}
    </div>
  ),
}))

const storeState = {
  fetchAllCategories: mockFetchAllCategories,
  allCategories: [
    { id: 1, name: '常用' },
    { id: 2, name: '开发' },
  ],
  createItem: mockCreateItem,
  updateItem: mockUpdateItem,
  createCategory: vi.fn(),
}

vi.mock('@/app/nav/stores/navStore', () => ({
  useNavStore: (selector: (state: typeof storeState) => unknown) => selector(storeState),
}))

describe('NavForm', () => {
  const push = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    mockFetchAllCategories.mockResolvedValue([])
    vi.mocked(useRouter).mockReturnValue({ push } as unknown as ReturnType<typeof useRouter>)
  })

  it('normalizes the url and auto-fetches title and icon on blur', async () => {
    const user = userEvent.setup()
    mockApiRequest.mockResolvedValue({
      title: '  GitHub \n Home ',
      favicon: 'https://github.com/favicon.ico',
    })
    render(<NavForm defaultCategoryId={2} />)

    const urlInput = screen.getByPlaceholderText('example.com')
    await user.type(urlInput, 'github.com')
    await user.tab()

    await waitFor(() => expect(screen.getByDisplayValue('GitHub Home')).toBeInTheDocument())
    expect(urlInput).toHaveValue('https://github.com')
    expect(mockApiRequest).toHaveBeenCalledWith(
      'fetch-title?url=https%3A%2F%2Fgithub.com',
      'GET',
      undefined,
      { handleError: false }
    )
    expect(screen.getByDisplayValue('https://github.com/favicon.ico')).toBeInTheDocument()
  })

  it('ignores favicons longer than the backend limit', async () => {
    const user = userEvent.setup()
    mockApiRequest.mockResolvedValue({
      title: 'Long',
      favicon: `https://example.com/${'a'.repeat(120)}.png`,
    })
    render(<NavForm />)

    await user.type(screen.getByPlaceholderText('example.com'), 'example.com')
    await user.tab()

    await waitFor(() => expect(screen.getByDisplayValue('Long')).toBeInTheDocument())
    expect(screen.getByPlaceholderText('选填，留空时使用站点 favicon')).toHaveValue('')
  })

  it('preselects the category from the page and returns to it after saving', async () => {
    const user = userEvent.setup()
    mockApiRequest.mockResolvedValue({ title: 'MDN' })
    mockCreateItem.mockResolvedValue({ id: 10 })
    render(<NavForm defaultCategoryId={2} />)

    expect(screen.getByTestId('category-combobox')).toHaveTextContent('开发')

    await user.type(screen.getByPlaceholderText('example.com'), 'developer.mozilla.org')
    await user.tab()
    await waitFor(() => expect(screen.getByDisplayValue('MDN')).toBeInTheDocument())

    await user.click(screen.getByRole('button', { name: '创建导航项' }))

    await waitFor(() => expect(mockCreateItem).toHaveBeenCalled())
    expect(mockCreateItem.mock.calls[0][0]).toMatchObject({
      nav_category_id: 2,
      name: 'MDN',
      url: 'https://developer.mozilla.org',
    })
    expect(push).toHaveBeenCalledWith('/nav?category=2')
  })

  it('save and continue keeps the category and clears the site fields', async () => {
    const user = userEvent.setup()
    mockCreateItem.mockResolvedValue({ id: 11 })
    render(<NavForm defaultCategoryId={1} />)

    await user.type(screen.getByPlaceholderText('输入网站名称'), 'Google')
    await user.type(screen.getByPlaceholderText('example.com'), 'https://google.com')
    await user.click(screen.getByRole('button', { name: '保存并继续添加' }))

    await waitFor(() => expect(mockCreateItem).toHaveBeenCalledTimes(1))
    await waitFor(() => expect(screen.getByPlaceholderText('example.com')).toHaveValue(''))
    expect(screen.getByPlaceholderText('输入网站名称')).toHaveValue('')
    expect(screen.getByTestId('category-combobox')).toHaveTextContent('常用')
    expect(push).not.toHaveBeenCalled()
  })

  it('shows a validation error instead of submitting without a category', async () => {
    const user = userEvent.setup()
    render(<NavForm />)

    await user.type(screen.getByPlaceholderText('输入网站名称'), 'Site')
    await user.type(screen.getByPlaceholderText('example.com'), 'https://site.com')
    await user.click(screen.getByRole('button', { name: '创建导航项' }))

    expect(await screen.findByText('请选择分类')).toBeInTheDocument()
    expect(mockCreateItem).not.toHaveBeenCalled()
  })

  it('focuses the url field on desktop (fine pointer) when adding', async () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(pointer: fine)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })) as unknown as typeof window.matchMedia
    try {
      render(<NavForm />)
      await waitFor(() => expect(screen.getByPlaceholderText('example.com')).toHaveFocus())
    } finally {
      window.matchMedia = original
    }
  })

  it('does not steal focus on touch devices', () => {
    render(<NavForm />)
    expect(screen.getByPlaceholderText('example.com')).not.toHaveFocus()
  })
})

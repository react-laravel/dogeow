import { fireEvent, render, screen } from '@testing-library/react'
import { useRouter } from 'next/navigation'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { configs } from '@/app/configs'
import BookPage from '../page'
import { recordReadingProgress } from '../utils/readingHistory'

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ src }: { src?: string }) => <div data-testid="book-cover-image" data-src={src} />,
}))

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback ?? key,
  }),
}))

const push = vi.fn()

describe('Book catalog page', () => {
  beforeEach(() => {
    localStorage.clear()
    push.mockClear()
    vi.mocked(useRouter).mockReturnValue({
      push,
      replace: vi.fn(),
      prefetch: vi.fn(),
      back: vi.fn(),
      forward: vi.fn(),
      refresh: vi.fn(),
    } as unknown as ReturnType<typeof useRouter>)
  })

  it('places a cover image beside each book title', () => {
    render(<BookPage />)

    for (const book of configs.books) {
      const title = book.fallbackTitle ?? book.id
      const heading = screen.getByRole('heading', { name: title })
      const card = heading.closest('button')

      expect(card).toBeTruthy()
      expect(card?.querySelector('[data-src]')).toHaveAttribute(
        'data-src',
        `/images/books/${book.id}.jpg`
      )
    }
  })

  it('opens the selected book', () => {
    render(<BookPage />)

    fireEvent.click(screen.getByRole('button', { name: /红楼梦/ }))

    expect(push).toHaveBeenCalledWith('/book/hongloumeng')
  })

  it('hides continue-reading and filters until a book has been opened', () => {
    render(<BookPage />)
    expect(screen.queryByRole('heading', { name: '继续阅读' })).not.toBeInTheDocument()
    expect(screen.queryByRole('group', { name: '书架筛选' })).not.toBeInTheDocument()
  })

  it('offers to continue the last book and filters to books in progress', () => {
    recordReadingProgress({
      bookId: 'luxun',
      chapterId: '0-1',
      chapterTitle: '第1卷 · 一觉',
      chapterIndex: 1,
      chapterCount: 4,
      chapterProgress: 0.5,
    })
    render(<BookPage />)

    fireEvent.click(screen.getByRole('button', { name: '继续阅读《鲁迅文集》：第1卷 · 一觉' }))
    expect(push).toHaveBeenCalledWith('/book/luxun')
    expect(screen.getAllByRole('progressbar', { name: '全书进度' })[0]).toHaveAttribute(
      'aria-valuenow',
      '38'
    )

    fireEvent.click(screen.getByRole('button', { name: '在读 1' }))
    expect(screen.getByRole('button', { name: '在读 1' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByRole('heading', { name: '红楼梦' })).not.toBeInTheDocument()
    expect(screen.getAllByText('读到 第1卷 · 一觉')).toHaveLength(2)
  })
})

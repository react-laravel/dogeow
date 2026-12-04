import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import WordPage from '../page'

const hooks = vi.hoisted(() => ({ review: { data: undefined as unknown } }))

vi.mock('../hooks/useWord', () => ({
  useWordSettings: () => ({ data: undefined }),
  useWordStats: () => ({ data: undefined }),
  useReviewWords: () => hooks.review,
}))
vi.mock('../components/ProgressStats', () => ({ ProgressStats: () => null }))
vi.mock('../components/CheckInCalendar', () => ({ CheckInCalendar: () => null }))

describe('WordPage', () => {
  beforeEach(() => {
    hooks.review = { data: undefined }
  })

  it('shows how many words are due for review', () => {
    hooks.review = {
      data: [
        { id: 1, content: 'a', difficulty: 1, frequency: 1 },
        { id: 2, content: 'b', difficulty: 1, frequency: 1 },
      ],
    }
    render(<WordPage />)
    const link = screen.getByRole('link', { name: /复习巩固/ })
    expect(link).toHaveTextContent('2 个单词到期，趁现在巩固')
    expect(screen.getByLabelText('2 个待复习')).toBeInTheDocument()
  })

  it('keeps the default description when nothing is due', () => {
    hooks.review = { data: [] }
    render(<WordPage />)
    expect(screen.getByRole('link', { name: /复习巩固/ })).toHaveTextContent('回顾到期单词')
    expect(screen.queryByLabelText(/个待复习/)).not.toBeInTheDocument()
  })
})

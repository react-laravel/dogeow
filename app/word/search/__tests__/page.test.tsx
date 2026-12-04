import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import React from 'react'

const { searchWord, createWord, classifyWordEducationLevel } = vi.hoisted(() => ({
  searchWord: vi.fn(),
  createWord: vi.fn(),
  classifyWordEducationLevel: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  usePathname: () => '/word/search',
  useRouter: () => ({ push: vi.fn() }),
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}))

vi.mock('../../hooks/useWord', () => ({
  searchWord,
  createWord,
  classifyWordEducationLevel,
}))

const pronunciation = vi.hoisted(() => ({
  playBritishPronunciation: vi.fn(),
  playAmericanPronunciation: vi.fn(),
}))
vi.mock('../../hooks/useWordPronunciation', () => ({ useWordPronunciation: () => pronunciation }))

vi.mock('../../components/WordDataEditor', () => ({
  WordDataEditor: ({ wordContent }: { wordContent: string }) => (
    <div data-testid="word-editor">editor:{wordContent}</div>
  ),
}))

import SearchWordPage from '../page'
import { toast } from 'sonner'

describe('SearchWordPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('keeps the query and shows empty-state CTA when API omits keyword', async () => {
    searchWord.mockResolvedValueOnce({ found: false })
    const user = userEvent.setup()

    render(<SearchWordPage />)

    await user.type(screen.getByPlaceholderText('输入英文单词'), 'hello')
    await user.click(screen.getByRole('button', { name: /搜索/ }))

    await waitFor(() => {
      expect(screen.getByText('未找到单词「hello」')).toBeInTheDocument()
    })
    expect(screen.getByTestId('word-editor')).toHaveTextContent('editor:hello')
    expect(toast.info).not.toHaveBeenCalled()
    expect(screen.getByPlaceholderText('输入英文单词')).toHaveValue('hello')
  })

  it('plays pronunciation, remembers searches and starts a fresh search', async () => {
    searchWord.mockResolvedValue({
      found: true,
      word: {
        id: 1,
        content: 'apple',
        phonetic_us: 'ˈæpl',
        difficulty: 1,
        frequency: 1,
        example_sentences: [{ en: 'An apple a day.', zh: '一天一苹果。' }],
      },
    })
    const user = userEvent.setup()
    const { unmount } = render(<SearchWordPage />)

    await user.type(screen.getByPlaceholderText('输入英文单词'), 'apple{Enter}')
    expect(await screen.findByRole('heading', { name: 'apple' })).toBeInTheDocument()
    expect(toast.success).not.toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: '英式发音' }))
    expect(pronunciation.playBritishPronunciation).toHaveBeenCalledWith('apple')
    await user.click(screen.getByRole('button', { name: '朗读例句 1' }))
    expect(pronunciation.playAmericanPronunciation).toHaveBeenCalledWith('An apple a day.')

    await user.click(screen.getByRole('button', { name: '继续搜索' }))
    const input = screen.getByPlaceholderText('输入英文单词')
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
    expect(screen.getByText('最近查过')).toBeInTheDocument()

    unmount()
    render(<SearchWordPage />)
    await user.click(await screen.findByRole('button', { name: 'apple' }))
    await waitFor(() => expect(searchWord).toHaveBeenLastCalledWith('apple'))

    await user.click(screen.getByRole('button', { name: '继续搜索' }))
    await user.click(screen.getByRole('button', { name: '清空记录' }))
    expect(screen.queryByText('最近查过')).not.toBeInTheDocument()
    expect(localStorage.getItem('word-search-recent')).toBe('[]')
  })
})

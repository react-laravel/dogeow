import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act, fireEvent } from '@testing-library/react'
import React from 'react'

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}))

vi.mock('@/lib/api', () => ({
  get: getMock,
  post: postMock,
}))

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))

import WordQuizPage from '../page'

describe('WordQuizPage loading', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows a timeout error with retry instead of spinning forever', async () => {
    getMock.mockImplementation(() => new Promise(() => {}))

    render(<WordQuizPage />)

    expect(screen.getByText('正在加载词库，请稍候…')).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(21_000)
    })

    await waitFor(() => {
      expect(screen.getByText('暂时无法开始测验')).toBeInTheDocument()
    })
    expect(screen.getByText(/加载测验超时/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '重试' })).toBeInTheDocument()
  })
})

function makeWords(bookId: number, page: number, count: number) {
  return Array.from({ length: count }, (_, index) => {
    const id = bookId * 1000 + page * 100 + index
    return { id, content: `w${id}`, explanation: `释义${id}`, difficulty: 1, frequency: 1 }
  })
}

describe('WordQuizPage progressive loading', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('starts after the first page of each book and loads the rest in the background', async () => {
    const laterPages: Array<() => void> = []
    getMock.mockImplementation((url: string) => {
      if (url === '/word/books') return Promise.resolve({ data: [{ id: 1 }, { id: 2 }] })
      const match = url.match(/books\/(\d+)\/words\?page=(\d+)/)
      const bookId = Number(match?.[1])
      const page = Number(match?.[2])
      const body = {
        data: makeWords(bookId, page, 3),
        meta: { current_page: page, last_page: 3, total: 9 },
      }
      if (page === 1) return Promise.resolve(body)
      return new Promise(resolve => laterPages.push(() => resolve(body)))
    })

    render(<WordQuizPage />)

    expect(await screen.findByText('这个单词最接近哪个释义？')).toBeInTheDocument()
    const requested = getMock.mock.calls.map(([url]) => url as string)
    expect(requested.filter(url => url.includes('page=1&'))).toHaveLength(2)
    // 后台按页继续补充词库，不阻塞首题
    await waitFor(() => expect(laterPages.length).toBeGreaterThan(0))
    await act(async () => {
      laterPages.splice(0).forEach(resolve => resolve())
    })
  })

  it('answers with number keys and Enter', async () => {
    getMock.mockImplementation((url: string) => {
      if (url === '/word/books') return Promise.resolve({ data: [{ id: 1 }] })
      return Promise.resolve({
        data: makeWords(1, 1, 6),
        meta: { current_page: 1, last_page: 1, total: 6 },
      })
    })
    postMock.mockResolvedValue({ tested_count: 1, correct_count: 1, estimated_vocabulary_size: 5 })

    render(<WordQuizPage />)
    await screen.findByText('这个单词最接近哪个释义？')

    fireEvent.keyDown(window, { key: '2' })
    const options = screen.getAllByRole('button', { pressed: true })
    expect(options).toHaveLength(1)
    expect(screen.getByRole('button', { name: '提交答案' })).toBeInTheDocument()

    await act(async () => {
      fireEvent.keyDown(window, { key: 'Enter' })
    })
    expect(postMock).toHaveBeenCalledWith('/word/quiz/estimate', {
      answers: [expect.objectContaining({ correct: expect.any(Boolean) })],
    })
    expect(await screen.findByRole('button', { name: /下一题/ })).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Enter' })
    expect(await screen.findByRole('button', { name: '不知道' })).toBeInTheDocument()
  })
})

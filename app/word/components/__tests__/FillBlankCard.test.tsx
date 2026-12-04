import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FillBlankCard } from '../FillBlankCard'
import type { Word } from '../../types'

vi.mock('../../hooks/useWordPronunciation', () => ({
  useWordPronunciation: () => ({
    playBritishPronunciation: vi.fn(),
    playAmericanPronunciation: vi.fn(),
  }),
}))

const word: Word = {
  id: 1,
  content: 'apple',
  explanation: 'n. 苹果',
  difficulty: 1,
  frequency: 1,
  example_sentences: [{ en: 'I ate an apple today.', zh: '我今天吃了一个苹果。' }],
}

function answer(value: string) {
  const input = screen.getByRole('textbox', { name: '单词答案' })
  fireEvent.change(input, { target: { value } })
  fireEvent.keyDown(input, { key: 'Enter' })
}

describe('FillBlankCard', () => {
  beforeEach(() => vi.clearAllMocks())

  it('shows the letter count and disables submitting an empty answer', () => {
    render(<FillBlankCard word={word} onNext={vi.fn()} />)
    expect(screen.getByText('I ate an _____ today.')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('5 个字母')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '提交答案' })).toBeDisabled()
  })

  it('gives a first-letter hint after one miss and still accepts the right answer', () => {
    const onNext = vi.fn()
    render(<FillBlankCard word={word} onNext={onNext} />)
    answer('apply')
    expect(screen.getByText('不对，再试一次：首字母是「a」')).toBeInTheDocument()
    expect(screen.getByText('I ate an a____ today.')).toBeInTheDocument()
    expect(screen.queryByText(/答案是/)).not.toBeInTheDocument()
    answer('Apple')
    expect(screen.getByText('正确（提示后答出）')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '下一个' }))
    expect(onNext).toHaveBeenCalledWith(true)
  })

  it('reveals the answer after two misses', () => {
    const onNext = vi.fn()
    render(<FillBlankCard word={word} onNext={onNext} />)
    answer('apply')
    answer('ample')
    expect(screen.getByText('答案是：apple')).toBeInTheDocument()
    expect(screen.getByText('n. 苹果')).toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('textbox', { name: '单词答案' }), { key: 'Enter' })
    expect(onNext).toHaveBeenCalledWith(false)
  })

  it('lets the learner give up straight away', () => {
    const onNext = vi.fn()
    render(<FillBlankCard word={word} onNext={onNext} />)
    fireEvent.click(screen.getByRole('button', { name: '不会' }))
    expect(screen.getByText('答案是：apple')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '下一个' }))
    expect(onNext).toHaveBeenCalledWith(false)
  })

  it('masks words containing regex characters safely', () => {
    render(
      <FillBlankCard
        word={{
          ...word,
          content: 'c++',
          example_sentences: [{ en: 'He writes c++ daily.', zh: '他每天写 C++。' }],
        }}
        onNext={vi.fn()}
      />
    )
    expect(screen.getByPlaceholderText('3 个字母')).toBeInTheDocument()
  })
})

describe('FillBlankCard short words', () => {
  it('hints with the meaning instead of giving away a one- or two-letter word', () => {
    render(
      <FillBlankCard
        word={{
          id: 2,
          content: 'an',
          explanation: 'art. 一个\nv. 其他',
          difficulty: 1,
          frequency: 1,
          example_sentences: [{ en: 'She has an idea.', zh: '她有一个主意。' }],
        }}
        onNext={vi.fn()}
      />
    )
    answer('a')
    expect(screen.getByText('不对，再试一次：art. 一个')).toBeInTheDocument()
    expect(screen.getByText('She has __ idea.')).toBeInTheDocument()
    expect(screen.queryByText(/首字母/)).not.toBeInTheDocument()
  })
})

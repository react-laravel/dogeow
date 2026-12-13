import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWordStore } from '../../stores/wordStore'
import { WordCard } from '../WordCard'
import { markWord } from '../../hooks/useWord'
import { waitForPendingMarks } from '../../utils/pendingMarks'
import { toast } from 'sonner'

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }))

const pronunciationMocks = vi.hoisted(() => ({
  cancel: vi.fn(),
  playBritishPronunciation: vi.fn(),
  playAmericanPronunciation: vi.fn(),
}))

vi.mock('../../hooks/useWordPronunciation', () => ({
  useWordPronunciation: () => pronunciationMocks,
}))

vi.mock('../../hooks/useWord', () => ({
  markWord: vi.fn(),
  markWordAsSimple: vi.fn(),
}))

vi.mock('../WordAIDialog', () => ({
  WordAIDialog: () => null,
}))

vi.mock('../EditWordDialog', () => ({
  EditWordDialog: () => null,
}))

describe('WordCard', () => {
  afterEach(() => vi.useRealTimers())
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(markWord).mockResolvedValue({ message: 'ok' })
    useWordStore.setState({ showTranslation: true })
  })

  it('reads an English example sentence from its speaker button', () => {
    const sentence = 'It angers me that people would fabricate a story like that.'

    render(
      <WordCard
        word={{
          id: 1,
          content: 'fabricate',
          difficulty: 1,
          frequency: 1,
          example_sentences: [{ en: sentence, zh: '人们编造这样的谎话让我感到愤怒。' }],
        }}
        onResult={vi.fn()}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: '朗读例句 1' }))

    expect(pronunciationMocks.playAmericanPronunciation).toHaveBeenCalledWith(sentence)
  })
  it('toggles syllable splitting when the word is clicked', () => {
    const { rerender } = render(
      <WordCard
        word={{ id: 1, content: 'institute', difficulty: 1, frequency: 1 }}
        onResult={vi.fn()}
      />
    )

    const wordButton = screen.getByRole('button', { name: 'institute' })
    expect(wordButton.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(wordButton)
    expect(screen.getByRole('button', { name: 'in-sti-tute' }).getAttribute('aria-pressed')).toBe(
      'true'
    )

    fireEvent.click(screen.getByRole('button', { name: 'in-sti-tute' }))
    expect(screen.getByRole('button', { name: 'institute' })).toBeDefined()

    // 换词后恢复为未分割
    fireEvent.click(screen.getByRole('button', { name: 'institute' }))
    rerender(
      <WordCard
        word={{ id: 2, content: 'building', difficulty: 1, frequency: 1 }}
        onResult={vi.fn()}
      />
    )
    expect(screen.getByRole('button', { name: 'building' }).getAttribute('aria-pressed')).toBe(
      'false'
    )
  })

  it.each([false, true])('respects automatic pronunciation = %s', async autoPronounce => {
    vi.useFakeTimers()
    render(
      <WordCard
        word={{ id: 1, content: 'test', difficulty: 1, frequency: 1 }}
        autoPronounce={autoPronounce}
        onResult={vi.fn()}
      />
    )
    await act(async () => {
      vi.advanceTimersByTime(250)
    })
    expect(pronunciationMocks.playAmericanPronunciation).toHaveBeenCalledTimes(
      autoPronounce ? 1 : 0
    )
    fireEvent.click(screen.getByRole('button', { name: '美式发音' }))
    expect(pronunciationMocks.playAmericanPronunciation).toHaveBeenLastCalledWith('test')
  })
  it('advances immediately while the mark is saved in the background, once per card', async () => {
    let resolve!: () => void
    vi.mocked(markWord).mockImplementationOnce(
      () =>
        new Promise(done => {
          resolve = () => done({ message: 'ok' })
        })
    )
    const onResult = vi.fn()
    render(
      <WordCard
        word={{ id: 1, content: 'test', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={onResult}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: '记住了' }))
    fireEvent.click(screen.getByRole('button', { name: '记住了' }))
    expect(onResult).toHaveBeenCalledTimes(1)
    expect(onResult).toHaveBeenCalledWith(true)
    expect(markWord).toHaveBeenCalledTimes(1)
    let flushed = false
    const waiting = waitForPendingMarks().then(() => (flushed = true))
    await act(async () => {})
    expect(flushed).toBe(false)
    await act(async () => {
      resolve()
      await waiting
    })
    expect(flushed).toBe(true)
  })
  it('offers a retry when saving the mark fails', async () => {
    vi.mocked(markWord).mockRejectedValueOnce(new Error('offline'))
    render(
      <WordCard
        word={{ id: 3, content: 'retry', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={vi.fn()}
      />
    )
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: '记住了' }))
    })
    expect(toast.error).toHaveBeenCalledWith(
      '「retry」的学习记录保存失败',
      expect.objectContaining({ action: expect.objectContaining({ label: '重试' }) })
    )
    const { action } = vi.mocked(toast.error).mock.calls[0][1] as unknown as {
      action: { onClick: () => void }
    }
    vi.mocked(markWord).mockResolvedValueOnce({ message: 'ok' })
    await act(async () => action.onClick())
    expect(markWord).toHaveBeenLastCalledWith(3, true)
  })
  it('does not save a forgotten new word but does advance', () => {
    const onResult = vi.fn()
    render(
      <WordCard
        word={{ id: 1, content: 'test', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={onResult}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: '尚未记住' }))
    expect(markWord).not.toHaveBeenCalled()
    expect(onResult).toHaveBeenCalledWith(false)
  })
  it('supports keyboard shortcuts to reveal, mark and pronounce', () => {
    useWordStore.setState({ showTranslation: false })
    const onResult = vi.fn()
    render(
      <WordCard
        word={{ id: 2, content: 'key', explanation: '钥匙', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={onResult}
      />
    )
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onResult).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: ' ' })
    expect(screen.getByText('钥匙')).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'p' })
    expect(pronunciationMocks.playAmericanPronunciation).toHaveBeenLastCalledWith('key')
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(onResult).toHaveBeenCalledWith(false)
  })
  it('ignores shortcuts typed into a text field', () => {
    const onResult = vi.fn()
    render(
      <>
        <input aria-label="其他输入" />
        <WordCard
          word={{ id: 2, content: 'key', difficulty: 1, frequency: 1 }}
          autoPronounce={false}
          onResult={onResult}
        />
      </>
    )
    fireEvent.keyDown(screen.getByLabelText('其他输入'), { key: '2' })
    expect(onResult).not.toHaveBeenCalled()
  })
  it('marks with a horizontal swipe once the meaning is shown', () => {
    const onResult = vi.fn()
    render(
      <WordCard
        word={{ id: 2, content: 'swipe', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={onResult}
      />
    )
    const card = screen.getByRole('article')
    fireEvent.touchStart(card, { touches: [{ clientX: 200, clientY: 300 }] })
    fireEvent.touchMove(card, { touches: [{ clientX: 140, clientY: 305 }] })
    fireEvent.touchEnd(card)
    expect(onResult).not.toHaveBeenCalled()
    fireEvent.touchStart(card, { touches: [{ clientX: 100, clientY: 300 }] })
    fireEvent.touchMove(card, { touches: [{ clientX: 220, clientY: 310 }] })
    fireEvent.touchEnd(card)
    expect(onResult).toHaveBeenCalledWith(false)
  })
  it('lets the dashed prompt area reveal the meaning', () => {
    useWordStore.setState({ showTranslation: false })
    render(
      <WordCard
        word={{ id: 1, content: 'test', explanation: '测试', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={vi.fn()}
      />
    )
    fireEvent.click(screen.getByRole('button', { name: /轻触此处查看释义/ }))
    expect(screen.getByText('测试')).toBeInTheDocument()
  })
  it('reveals the explanation before offering memory actions', () => {
    useWordStore.setState({ showTranslation: false })
    render(
      <WordCard
        word={{ id: 1, content: 'test', explanation: '测试', difficulty: 1, frequency: 1 }}
        autoPronounce={false}
        onResult={vi.fn()}
      />
    )
    expect(screen.queryByText('测试')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '查看释义' }))
    expect(screen.getByText('测试')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '记住了' })).toBeEnabled()
  })
})

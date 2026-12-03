import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChapterEndNav } from '../ChapterEndNav'

describe('ChapterEndNav', () => {
  it('offers the next and previous chapter at the end of a chapter', () => {
    const onNext = vi.fn()
    const onPrev = vi.fn()
    render(<ChapterEndNav prevTitle="故乡" nextTitle="社戏" onPrev={onPrev} onNext={onNext} />)
    fireEvent.click(screen.getByRole('button', { name: /下一章\s*社戏/ }))
    fireEvent.click(screen.getByRole('button', { name: '上一章：故乡' }))
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(onPrev).toHaveBeenCalledTimes(1)
  })

  it('says when the book is finished', () => {
    render(<ChapterEndNav prevTitle="故乡" onPrev={vi.fn()} />)
    expect(screen.getByText('已经是最后一章')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /下一章/ })).not.toBeInTheDocument()
  })
})

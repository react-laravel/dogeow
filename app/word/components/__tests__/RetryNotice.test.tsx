import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RetryNotice, StudyHeader } from '../WordPageHeader'

describe('RetryNotice', () => {
  it('stays hidden until a word is sent back', () => {
    const { container } = render(<RetryNotice count={0} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('tells the learner how many words will come back', () => {
    render(<RetryNotice count={2} />)
    expect(screen.getByRole('status')).toHaveTextContent('2 个没记住的单词已放回队尾')
  })
})

describe('StudyHeader', () => {
  it('reports progress through an accessible progress bar', () => {
    render(<StudyHeader title="今日学习" completed={3} total={10} />)
    const bar = screen.getByRole('progressbar', { name: '今日学习进度' })
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar.firstElementChild).toHaveStyle({ width: '30%' })
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StudyHeader } from '../WordPageHeader'

describe('StudyHeader', () => {
  it('reports progress through an accessible progress bar', () => {
    render(<StudyHeader title="今日学习" completed={3} total={10} />)
    const bar = screen.getByRole('progressbar', { name: '今日学习进度' })
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar.firstElementChild).toHaveStyle({ width: '30%' })
  })
})

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ReaderLoadingScreen, ReaderSkeleton } from '../ReaderSkeleton'

describe('ReaderSkeleton', () => {
  it('announces chapter loading to assistive tech', () => {
    render(<ReaderSkeleton />)
    expect(screen.getByRole('status')).toHaveTextContent('正在加载章节…')
  })

  it('uses the reader theme while the book index loads', () => {
    const { container } = render(<ReaderLoadingScreen theme="sepia" />)
    expect(screen.getByRole('status')).toHaveTextContent('正在加载书目…')
    expect(container.firstChild).toHaveStyle({ backgroundColor: '#f4ecd8' })
  })

  it('shows load errors as an alert', () => {
    render(<ReaderLoadingScreen theme="dark" error="书目索引加载失败" />)
    expect(screen.getByRole('alert')).toHaveTextContent('书目索引加载失败')
  })
})

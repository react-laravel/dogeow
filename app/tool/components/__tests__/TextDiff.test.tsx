import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, beforeEach } from 'vitest'
import TextDiff from '../TextDiff'

describe('TextDiff', () => {
  beforeEach(() => sessionStorage.clear())

  it('shows an empty-state hint before any input', () => {
    render(<TextDiff />)
    expect(screen.getByText(/差异会实时显示在这里/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /清空/ })).toBeDisabled()
  })

  it('shows diff stats and identical state', () => {
    render(<TextDiff />)
    const oldBox = screen.getByLabelText('原文 / 旧内容')
    const newBox = screen.getByLabelText('对比 / 新内容')
    fireEvent.change(oldBox, { target: { value: 'a\nb' } })
    fireEvent.change(newBox, { target: { value: 'a\nc\nd' } })
    expect(screen.getByText('+2 行')).toBeInTheDocument()
    expect(screen.getByText('-1 行')).toBeInTheDocument()
    expect(screen.getByTestId('diff-split')).toBeInTheDocument()

    fireEvent.change(newBox, { target: { value: 'a\nb' } })
    expect(screen.getByText('两段文本完全相同')).toBeInTheDocument()
  })

  it('swaps and clears both sides', () => {
    render(<TextDiff />)
    const oldBox = screen.getByLabelText('原文 / 旧内容') as HTMLTextAreaElement
    const newBox = screen.getByLabelText('对比 / 新内容') as HTMLTextAreaElement
    fireEvent.change(oldBox, { target: { value: 'old' } })
    fireEvent.change(newBox, { target: { value: 'new' } })
    fireEvent.click(screen.getByRole('button', { name: /交换左右/ }))
    expect(oldBox.value).toBe('new')
    expect(newBox.value).toBe('old')
    fireEvent.click(screen.getByRole('button', { name: /清空/ }))
    expect(oldBox.value).toBe('')
    expect(newBox.value).toBe('')
  })

  it('keeps inputs after remount (switching tools)', () => {
    const { unmount } = render(<TextDiff />)
    fireEvent.change(screen.getByLabelText('原文 / 旧内容'), { target: { value: 'kept' } })
    unmount()
    render(<TextDiff />)
    expect(screen.getByLabelText('原文 / 旧内容')).toHaveValue('kept')
  })

  it('treats whitespace-only changes as identical when ignoring whitespace', () => {
    render(<TextDiff />)
    fireEvent.change(screen.getByLabelText('原文 / 旧内容'), { target: { value: '  a\nb  ' } })
    fireEvent.change(screen.getByLabelText('对比 / 新内容'), { target: { value: 'a\nb' } })
    expect(screen.queryByText('两段文本完全相同')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: '忽略行首尾空白' }))
    expect(screen.getByText('两段文本完全相同')).toBeInTheDocument()
  })
})

import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { NoteSaveStatus, getNoteSaveStatusLabel } from '../NoteSaveStatus'

describe('getNoteSaveStatusLabel', () => {
  it('maps each state to a Chinese label', () => {
    expect(getNoteSaveStatusLabel('idle')).toBe('')
    expect(getNoteSaveStatusLabel('dirty')).toBe('未保存')
    expect(getNoteSaveStatusLabel('saving')).toBe('保存中…')
    expect(getNoteSaveStatusLabel('saved')).toBe('已保存')
    expect(getNoteSaveStatusLabel('error')).toBe('保存失败，请重试')
  })

  it('includes the last saved time when available', () => {
    expect(getNoteSaveStatusLabel('saved', new Date(2026, 0, 1, 9, 5))).toBe('已保存 09:05')
  })
})

describe('NoteSaveStatus', () => {
  it('announces the state through a polite live region', () => {
    render(<NoteSaveStatus state="dirty" />)
    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveTextContent('未保存')
  })

  it('shows the word count only when there is content', () => {
    const { rerender } = render(<NoteSaveStatus state="saved" wordCount={0} />)
    expect(screen.queryByText(/字/)).not.toBeInTheDocument()
    rerender(<NoteSaveStatus state="saved" wordCount={42} />)
    expect(screen.getByText('· 42 字')).toBeInTheDocument()
  })

  it('omits the separator when there is no status label', () => {
    render(<NoteSaveStatus state="idle" wordCount={7} />)
    expect(screen.getByText('7 字')).toBeInTheDocument()
  })
})

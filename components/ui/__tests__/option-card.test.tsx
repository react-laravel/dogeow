import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { OptionCard } from '../option-card'

describe('OptionCard', () => {
  it('marks the selected option and highlights its label', () => {
    render(<OptionCard selected onSelect={vi.fn()} label="深色" description="夜间使用" />)
    const option = screen.getByRole('button', { name: /深色/ })
    expect(option).toHaveAttribute('aria-pressed', 'true')
    expect(option).toHaveClass('border-primary', 'min-h-11')
    expect(screen.getByText('深色')).toHaveClass('text-primary')
    expect(screen.getByText('夜间使用')).toBeInTheDocument()
  })

  it('calls onSelect when clicked and not when disabled', () => {
    const onSelect = vi.fn()
    const { rerender } = render(<OptionCard selected={false} onSelect={onSelect} label="浅色" />)
    const option = screen.getByRole('button', { name: '浅色' })
    expect(option).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(option)
    expect(onSelect).toHaveBeenCalledTimes(1)

    rerender(<OptionCard selected={false} onSelect={onSelect} label="浅色" disabled />)
    fireEvent.click(screen.getByRole('button', { name: '浅色' }))
    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})

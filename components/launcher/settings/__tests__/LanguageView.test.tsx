import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageView } from '../LanguageView'

const refreshDetection = vi.fn()

vi.mock('@/hooks/useTranslation', () => ({
  useLanguageDetection: () => ({
    refreshDetection,
    isDetecting: false,
    detectionStats: { confidence: 0.9 },
  }),
}))

vi.mock('@/stores/languageStore', () => ({
  useLanguageStore: () => ({ isAutoDetected: true }),
}))

vi.mock('@/components/ui/language-selector', () => ({
  LanguageSelector: ({ variant }: { variant?: string }) => (
    <div data-testid="language-selector" data-variant={variant} />
  ),
}))

describe('LanguageView', () => {
  it('uses the shared option-card list like the other settings views', () => {
    render(<LanguageView onBack={vi.fn()} />)

    expect(screen.getByTestId('language-selector')).toHaveAttribute('data-variant', 'list')
    expect(screen.getByText('选择语言')).toHaveClass('text-sm')
    expect(screen.getByText('当前使用自动检测语言')).toBeInTheDocument()
  })

  it('re-detects the language from the labelled refresh button', () => {
    render(<LanguageView onBack={vi.fn()} />)

    fireEvent.click(screen.getByRole('button', { name: '重新检测语言' }))
    expect(refreshDetection).toHaveBeenCalledTimes(1)
  })
})

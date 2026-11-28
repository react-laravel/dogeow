import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, vi } from 'vitest'
import { useFestivalSkinStore } from '@/stores/festivalSkinStore'
import { LayoutRenderer } from '../LayoutRenderer'

vi.mock('@/components/app/RouteAwareAiLauncher', () => ({
  RouteAwareAiLauncher: () => <div data-testid="app-launcher" />,
}))

vi.mock('@/components/display/ScrollButton', () => ({
  ScrollButton: () => <div data-testid="scroll-button" />,
}))

describe('LayoutRenderer', () => {
  afterEach(() => {
    useFestivalSkinStore.setState({ mode: 'auto', manualSkin: 'default' })
  })

  it('renders the default shell on regular routes', () => {
    render(
      <LayoutRenderer>
        <div data-testid="content">content</div>
      </LayoutRenderer>
    )

    expect(screen.getByTestId('app-launcher')).toBeInTheDocument()
    expect(screen.getByTestId('scroll-button')).toBeInTheDocument()
    expect(screen.getByTestId('content')).toBeInTheDocument()
    expect(document.getElementById('header-container')).toHaveClass('safe-area-header')
    expect(document.querySelector('[data-theme-layout="unified"]')).toBeInTheDocument()
  })

  it('applies the active festival skin to the whole site via body', async () => {
    useFestivalSkinStore.setState({ mode: 'manual', manualSkin: 'halloween' })
    const { unmount } = render(
      <LayoutRenderer>
        <div>content</div>
      </LayoutRenderer>
    )

    await waitFor(() => expect(document.body).toHaveAttribute('data-festival', 'halloween'))
    expect(document.body).toHaveClass('dark')

    unmount()
    expect(document.body).not.toHaveAttribute('data-festival')
    expect(document.body).not.toHaveClass('dark')
  })

  it('uses the season theme for a solar term skin', async () => {
    useFestivalSkinStore.setState({ mode: 'manual', manualSkin: 'term-dongzhi' })
    render(
      <LayoutRenderer>
        <div>content</div>
      </LayoutRenderer>
    )

    await waitFor(() => expect(document.body).toHaveAttribute('data-festival', 'term-winter'))
    expect(document.body).toHaveAttribute('data-festival-skin', 'term-dongzhi')
    expect(document.body).not.toHaveClass('dark')
  })

  it('clears a stale skin left by the boot script and refreshes the cache', async () => {
    document.body.dataset.festival = 'christmas'
    document.body.classList.add('dark')
    render(
      <LayoutRenderer>
        <div>content</div>
      </LayoutRenderer>
    )

    await waitFor(() => expect(document.body).not.toHaveAttribute('data-festival'))
    expect(document.body).not.toHaveClass('dark')
    expect(localStorage.getItem('festival-skin-boot')).not.toBeNull()
  })

  it('leaves body untouched with the default skin', async () => {
    render(
      <LayoutRenderer>
        <div>content</div>
      </LayoutRenderer>
    )

    await waitFor(() => expect(screen.getByText('content')).toBeInTheDocument())
    expect(document.body).not.toHaveAttribute('data-festival')
  })
})

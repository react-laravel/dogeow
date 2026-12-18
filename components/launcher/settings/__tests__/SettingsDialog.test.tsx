import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useFestivalSkinStore } from '@/stores/festivalSkinStore'
import { useThemeStore } from '@/stores/themeStore'
import { SettingsDialog } from '../SettingsDialog'

vi.mock('next-themes', () => ({ useTheme: () => ({ theme: 'light' }) }))

const toastSuccess = vi.hoisted(() => vi.fn())
vi.mock('sonner', () => ({ toast: { success: toastSuccess, error: vi.fn() } }))

function renderDialog() {
  return render(
    <SettingsDialog
      open
      onOpenChange={vi.fn()}
      backgroundImage=""
      setBackgroundImage={vi.fn()}
      customBackgrounds={[]}
      setCustomBackgrounds={vi.fn()}
    />
  )
}

describe('SettingsDialog', () => {
  beforeEach(() => {
    toastSuccess.mockClear()
    HTMLElement.prototype.scrollIntoView = vi.fn()
    useFestivalSkinStore.getState().resetToDefaults()
    useThemeStore.setState({
      themeMode: 'light',
      restPeriod: { startHour: 23, endHour: 6 },
      customCursorEnabled: false,
      themeTransitionEnabled: false,
    })
  })

  it('renders the selected section as a labelled tab panel with a short description', () => {
    renderDialog()

    const panel = screen.getByRole('tabpanel', { name: '颜色' })
    expect(panel).toHaveAttribute('id', 'settings-panel-color')
    expect(screen.getByText('浅色、深色，或按系统和时段自动切换')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /跟随系统.*随设备的浅色\/深色设置自动切换/ })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: '节日' }))
    expect(screen.getByRole('tabpanel', { name: '节日' })).toBeInTheDocument()
    expect(screen.getByText('节日和节气当天的全站装扮')).toBeInTheDocument()
  })

  it('disables reset while a section is already at its defaults', () => {
    renderDialog()

    expect(screen.getByRole('button', { name: '恢复默认' })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: '深色' }))
    expect(useThemeStore.getState().themeMode).toBe('dark')
    expect(screen.getByRole('button', { name: '恢复默认' })).toBeEnabled()

    fireEvent.click(screen.getByRole('button', { name: '恢复默认' }))
    expect(useThemeStore.getState().themeMode).toBe('light')
    expect(toastSuccess).toHaveBeenCalledWith('「颜色」已恢复默认')
  })

  it('resets festival skin preferences from the festival tab', () => {
    useFestivalSkinStore.setState({
      mode: 'manual',
      manualSkin: 'term-dongzhi',
      effectsEnabled: false,
    })
    renderDialog()

    fireEvent.click(screen.getByRole('tab', { name: '节日' }))
    fireEvent.click(screen.getByRole('button', { name: '恢复默认' }))

    expect(useFestivalSkinStore.getState()).toMatchObject({
      mode: 'auto',
      manualSkin: 'default',
      effectsEnabled: true,
    })
    expect(screen.getByRole('button', { name: '跟随节日' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('offers no reset on sections without defaults to restore', () => {
    renderDialog()

    fireEvent.click(screen.getByRole('tab', { name: '语言' }))

    expect(screen.queryByRole('button', { name: '恢复默认' })).not.toBeInTheDocument()
  })
})

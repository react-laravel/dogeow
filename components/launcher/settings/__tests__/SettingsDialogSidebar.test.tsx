import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SettingsDialogSidebar, type SettingsSection } from '../SettingsDialogSidebar'

function ControlledSidebar({ isMdScreen = false }: { isMdScreen?: boolean }) {
  const [section, setSection] = useState<SettingsSection>('color')
  return (
    <SettingsDialogSidebar activeSection={section} isMdScreen={isMdScreen} onSelect={setSection} />
  )
}

describe('SettingsDialogSidebar', () => {
  it('exposes the setting categories as tabs with one selected', () => {
    const onSelect = vi.fn()
    render(<SettingsDialogSidebar activeSection="color" isMdScreen={false} onSelect={onSelect} />)

    expect(screen.getByRole('tablist', { name: '设置分类' })).toBeInTheDocument()
    const colorTab = screen.getByRole('tab', { name: '颜色' })
    expect(colorTab).toHaveAttribute('aria-selected', 'true')
    expect(colorTab).toHaveAttribute('aria-controls', 'settings-panel-color')
    expect(colorTab).toHaveAttribute('tabindex', '0')
    expect(screen.getByRole('tab', { name: '语言' })).toHaveAttribute('tabindex', '-1')
    expect(screen.queryByRole('tab', { name: '全屏' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: '语言' }))
    expect(onSelect).toHaveBeenCalledWith('language')

    fireEvent.click(screen.getByRole('tab', { name: '节日' }))
    expect(onSelect).toHaveBeenCalledWith('festival')
  })

  it('moves between tabs with arrow, Home and End keys', () => {
    render(<ControlledSidebar isMdScreen />)
    const tablist = screen.getByRole('tablist', { name: '设置分类' })

    fireEvent.keyDown(tablist, { key: 'ArrowRight' })
    expect(screen.getByRole('tab', { name: '语言' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: '语言' })).toHaveFocus()

    fireEvent.keyDown(tablist, { key: 'End' })
    expect(screen.getByRole('tab', { name: '全屏' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.keyDown(tablist, { key: 'ArrowDown' })
    expect(screen.getByRole('tab', { name: '颜色' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.keyDown(tablist, { key: 'ArrowLeft' })
    expect(screen.getByRole('tab', { name: '全屏' })).toHaveAttribute('aria-selected', 'true')

    fireEvent.keyDown(tablist, { key: 'Home' })
    expect(screen.getByRole('tab', { name: '颜色' })).toHaveAttribute('aria-selected', 'true')
  })

  it('scrolls the selected tab into view on narrow screens', () => {
    const scrollIntoView = vi.fn()
    HTMLElement.prototype.scrollIntoView = scrollIntoView
    const { rerender } = render(
      <SettingsDialogSidebar activeSection="color" isMdScreen={false} onSelect={vi.fn()} />
    )
    scrollIntoView.mockClear()

    rerender(<SettingsDialogSidebar activeSection="apps" isMdScreen={false} onSelect={vi.fn()} />)

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole('tab', { name: '应用展示' }))
  })
})

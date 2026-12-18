import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AppsListView } from '../SettingsDialogViews'

describe('AppsListView', () => {
  it('labels both setting groups and exposes the selected choices', () => {
    render(
      <AppsListView
        siteLayout="icon"
        setSiteLayout={vi.fn()}
        projectCoverMode="image"
        setProjectCoverMode={vi.fn()}
      />
    )

    expect(screen.getByRole('group', { name: '首页布局' })).toBeInTheDocument()
    expect(screen.getByText('控制首页应用入口的排列方式')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '图标' })).toHaveAttribute('aria-pressed', 'true')

    expect(screen.getByRole('group', { name: '封面样式' })).toBeInTheDocument()
    expect(screen.getByText('控制应用卡片使用图片、纯色或无封面')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '图片' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('updates layout and cover choices', () => {
    const setSiteLayout = vi.fn()
    const setProjectCoverMode = vi.fn()

    render(
      <AppsListView
        siteLayout="icon"
        setSiteLayout={setSiteLayout}
        projectCoverMode="image"
        setProjectCoverMode={setProjectCoverMode}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: '网格' }))
    fireEvent.click(screen.getByRole('button', { name: '纯色' }))

    expect(setSiteLayout).toHaveBeenCalledWith('grid')
    expect(setProjectCoverMode).toHaveBeenCalledWith('color')
  })

  it('previews the home tiles live with the selected layout and cover', () => {
    const props = { setSiteLayout: vi.fn(), setProjectCoverMode: vi.fn() }
    const { rerender } = render(
      <AppsListView {...props} siteLayout="grid" projectCoverMode="image" />
    )

    expect(screen.getByRole('img', { name: '首页效果预览' })).toBeInTheDocument()
    const preview = screen.getByTestId('home-tiles-preview')
    expect(preview).toHaveAttribute('inert')
    expect(preview.querySelectorAll('[data-tile-card]').length).toBeGreaterThan(0)
    expect(preview.querySelector('img')).toBeInTheDocument()

    rerender(<AppsListView {...props} siteLayout="grid" projectCoverMode="none" />)
    expect(preview.querySelector('img')).not.toBeInTheDocument()

    rerender(<AppsListView {...props} siteLayout="icon" projectCoverMode="none" />)
    expect(preview.querySelector('[data-tile-card]')).not.toBeInTheDocument()
  })
})

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { Tile } from '@/app/types'
import { IconLayout } from '../IconLayout'
import { MagazineLayout } from '../MagazineLayout'

vi.mock('next/image', () => ({
  __esModule: true,
  default: ({ alt }: { alt?: string }) => <div data-testid="image" data-alt={alt} />,
}))

vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, fallback?: string) => fallback || key,
  }),
}))

const tiles = [
  {
    name: 'thing',
    nameKey: 'nav.thing',
    nameCn: '物品',
    href: '/thing',
    color: '#2196F3',
    needLogin: true,
  },
  {
    name: 'nav',
    nameKey: 'nav.nav',
    nameCn: '导航',
    href: '/nav',
    color: '#FFA000',
    needLogin: false,
  },
] as Tile[]

const getTileStatus = (tile: Tile) => ({ needsLogin: Boolean(tile.needLogin) })

describe.each([
  ['IconLayout', IconLayout],
  ['MagazineLayout', MagazineLayout],
])('%s', (_name, Layout) => {
  it('announces login-required tiles to screen readers', () => {
    render(
      <Layout
        tiles={tiles}
        projectCoverMode="none"
        getTileStatus={getTileStatus}
        handleTileClick={vi.fn()}
      />
    )

    expect(screen.getByRole('button', { name: '物品（需要登录）' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '导航' })).toBeInTheDocument()
  })

  it('marks only the navigating tile as busy', () => {
    render(
      <Layout
        tiles={tiles}
        projectCoverMode="none"
        getTileStatus={getTileStatus}
        handleTileClick={vi.fn()}
        pendingTileName="nav"
      />
    )

    expect(screen.getByRole('button', { name: '导航' })).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByRole('button', { name: '物品（需要登录）' })).not.toHaveAttribute(
      'aria-busy'
    )
  })

  it('reports hover, focus and touch intent so routes can be prefetched', () => {
    const onTileIntent = vi.fn()
    render(
      <Layout
        tiles={tiles}
        projectCoverMode="none"
        getTileStatus={getTileStatus}
        handleTileClick={vi.fn()}
        onTileIntent={onTileIntent}
      />
    )
    const button = screen.getByRole('button', { name: '导航' })

    fireEvent.pointerEnter(button)
    fireEvent.focus(button)
    fireEvent.touchStart(button)

    expect(onTileIntent).toHaveBeenCalledTimes(3)
    expect(onTileIntent).toHaveBeenCalledWith(tiles[1])
  })

  it('calls the click handler with the tile', () => {
    const handleTileClick = vi.fn()
    render(
      <Layout
        tiles={tiles}
        projectCoverMode="none"
        getTileStatus={getTileStatus}
        handleTileClick={handleTileClick}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: '导航' }))

    expect(handleTileClick).toHaveBeenCalledWith(tiles[1])
  })
})

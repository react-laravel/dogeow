'use client'

import dynamic from 'next/dynamic'
import { configs } from '@/app/configs'
import type { Tile } from '@/app/types'
import { ThemedTileCard } from '@/components/app/ThemedTileCard'
import type { SiteLayout } from '@/stores/layoutStore'
import type { ProjectCoverMode } from '@/stores/projectCoverStore'

const MagazineLayout = dynamic(
  () => import('@/components/app/MagazineLayout').then(mod => mod.MagazineLayout),
  { ssr: true }
)
const IconLayout = dynamic(
  () => import('@/components/app/IconLayout').then(mod => mod.IconLayout),
  { ssr: true }
)
const HOME_TILES_GAP = 'gap-4'

export type TileStatusGetter = (tile: Tile) => { needsLogin: boolean }

interface TileLayoutProps {
  tiles: Tile[]
  projectCoverMode: ProjectCoverMode
  getTileStatus: TileStatusGetter
  handleTileClick: (tile: Tile) => void
  pendingTileName?: string | null
  onTileIntent?: (tile: Tile) => void
}

function GridLayout({
  tiles,
  projectCoverMode,
  getTileStatus,
  handleTileClick,
  pendingTileName,
  onTileIntent,
}: TileLayoutProps) {
  return (
    <div
      className={`grid ${HOME_TILES_GAP}`}
      style={{
        gridTemplateAreas: configs.gridLayout.templateAreas,
        gridTemplateColumns: `repeat(${configs.gridLayout.columns}, minmax(0, 1fr))`,
      }}
    >
      {tiles.map((tile, index) => (
        <div
          key={tile.name}
          style={{ gridArea: tile.name }}
          aria-busy={pendingTileName === tile.name || undefined}
          onPointerEnter={() => onTileIntent?.(tile)}
          onTouchStart={() => onTileIntent?.(tile)}
          onFocus={() => onTileIntent?.(tile)}
        >
          <ThemedTileCard
            tile={tile}
            index={index}
            projectCoverMode={projectCoverMode}
            needsLogin={getTileStatus(tile).needsLogin}
            onClick={() => handleTileClick(tile)}
          />
        </div>
      ))}
    </div>
  )
}

/** 首页应用入口；设置里的实时预览也用它，保证所见即所得 */
export function HomeTiles({ layout, ...layoutProps }: TileLayoutProps & { layout: SiteLayout }) {
  if (layout === 'magazine') return <MagazineLayout {...layoutProps} />
  if (layout === 'grid') return <GridLayout {...layoutProps} />
  return <IconLayout {...layoutProps} />
}

'use client'

import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { configs } from '@/app/configs'
import type { Tile } from '@/app/types'
import { ThemedTileCard } from '@/components/app/ThemedTileCard'
import { PageContainer } from '@/components/layout'
import { useTileManagement } from '@/hooks/useTileManagement'
import { useTranslation } from '@/hooks/useTranslation'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import { FestivalCountdown } from '@/components/festival/FestivalCountdown'
import { useLayoutStore, type SiteLayout } from '@/stores/layoutStore'
import type { ProjectCoverMode } from '@/stores/projectCoverStore'

const MagazineLayout = dynamic(
  () => import('@/components/app/MagazineLayout').then(mod => mod.MagazineLayout),
  { ssr: true }
)
const IconLayout = dynamic(
  () => import('@/components/app/IconLayout').then(mod => mod.IconLayout),
  { ssr: true }
)
const FestivalHero = dynamic(
  () => import('@/components/festival/FestivalHero').then(mod => mod.FestivalHero),
  { ssr: false }
)
const Footer = dynamic(() => import('@/components/app/Footer'), { ssr: true })

const HOME_TILES_GAP = 'gap-4'

type TileStatusGetter = (tile: Tile) => { needsLogin: boolean }

interface TileLayoutProps {
  tiles: Tile[]
  projectCoverMode: ProjectCoverMode
  getTileStatus: TileStatusGetter
  handleTileClick: (tile: Tile) => void
  pendingTileName?: string | null
  onTileIntent?: (tile: Tile) => void
}

// 首屏还不知道登录态：先不显示锁标，避免已登录用户每次打开都看到锁标闪一下
const getInitialTileStatus: TileStatusGetter = () => ({ needsLogin: false })

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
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

function HomeTiles({ layout, ...layoutProps }: TileLayoutProps & { layout: SiteLayout }) {
  if (layout === 'magazine') return <MagazineLayout {...layoutProps} />
  if (layout === 'grid') return <GridLayout {...layoutProps} />
  return <IconLayout {...layoutProps} />
}

export function HomePage() {
  const { tiles, projectCoverMode, handleTileClick, getTileStatus, prefetchTile, pendingTileName } =
    useTileManagement()
  const siteLayout = useLayoutStore(state => state.siteLayout)
  const { t } = useTranslation()
  const isHydrated = useHydrated()
  const festival = useFestivalSkin()

  // SSR / 首屏固定 icon，避免与本地持久化布局不一致导致闪烁
  const layout: SiteLayout = isHydrated ? siteLayout : 'icon'
  const coverMode: ProjectCoverMode = isHydrated ? projectCoverMode : 'image'
  const statusGetter = isHydrated ? getTileStatus : getInitialTileStatus

  return (
    <>
      <PageContainer className="space-y-5 py-4 sm:space-y-9 sm:py-10">
        {festival.skin.id !== 'default' ? (
          <FestivalHero
            skin={festival.skin}
            today={festival.today}
            effects={festival.effectsEnabled}
            greeting={festival.greetingEnabled}
          />
        ) : (
          <header data-home-intro className="max-w-3xl space-y-2 sm:space-y-3">
            <div className="bg-primary/10 text-primary ring-primary/20 hidden items-center sm:inline-flex gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide ring-1 ring-inset">
              <span aria-hidden className="bg-primary size-1.5 rounded-full" />
              {t('home.eyebrow', '数字后花园')}
            </div>
            <h1 className="text-foreground text-2xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
              {t('home.title', 'DogeOW - 个人工具和游戏平台')}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-6 text-pretty sm:text-base sm:leading-7">
              {t(
                'home.description',
                '一个以自用和测试为主的个人工具平台，欢迎来到我的数字后花园！'
              )}
            </p>
            <FestivalCountdown />
          </header>
        )}

        <section aria-label={t('home.section_tiles', '应用入口')}>
          <HomeTiles
            layout={layout}
            tiles={tiles}
            projectCoverMode={coverMode}
            getTileStatus={statusGetter}
            handleTileClick={handleTileClick}
            pendingTileName={pendingTileName}
            onTileIntent={isHydrated ? prefetchTile : undefined}
          />
        </section>
      </PageContainer>

      <Footer />
    </>
  )
}

'use client'

import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Gamepad2, Heart, Music, Sparkles, Star } from 'lucide-react'
import Logo from '@/public/80.png'
import { configs } from '@/app/configs'
import type { Tile } from '@/app/types'
import { ThemedTileCard } from '@/components/app/ThemedTileCard'
import { PageContainer } from '@/components/layout'
import { useTileManagement } from '@/hooks/useTileManagement'
import { useTranslation } from '@/hooks/useTranslation'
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
const Footer = dynamic(() => import('@/components/app/Footer'), { ssr: true })

const HOME_TILES_GAP = 'gap-4'

type TileStatusGetter = (tile: Tile) => { needsLogin: boolean }

interface TileLayoutProps {
  tiles: Tile[]
  projectCoverMode: ProjectCoverMode
  getTileStatus: TileStatusGetter
  handleTileClick: (tile: Tile) => void
}

const getInitialTileStatus: TileStatusGetter = tile => ({
  needsLogin: Boolean(tile.needLogin),
})

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
}

function GridLayout({ tiles, projectCoverMode, getTileStatus, handleTileClick }: TileLayoutProps) {
  const { t } = useTranslation()

  return (
    <div
      className={`grid ${HOME_TILES_GAP}`}
      style={{
        gridTemplateAreas: configs.gridLayout.templateAreas,
        gridTemplateColumns: `repeat(${configs.gridLayout.columns}, minmax(0, 1fr))`,
      }}
    >
      {tiles.map((tile, index) => (
        <div key={tile.name} style={{ gridArea: tile.name }}>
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

/** 首页横幅里的漂浮小贴纸，纯装饰 */
function HeroDecorations() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="bg-fun-pink/15 absolute -top-16 -left-10 size-48 rounded-full blur-2xl" />
      <div className="bg-fun-sky/15 absolute -right-10 -bottom-20 size-56 rounded-full blur-2xl" />
      <Star className="text-fun-sun fill-fun-sun animate-floaty absolute top-4 right-[38%] size-5 [--floaty-rotate:12deg] [animation-delay:-1.2s] sm:size-6" />
      <Heart className="text-fun-pink fill-fun-pink animate-floaty absolute right-5 bottom-4 size-4 [--floaty-rotate:-10deg] [animation-delay:-2.4s] sm:right-[30%] sm:size-5" />
      <Music className="text-fun-sky animate-floaty absolute top-5 right-6 size-5 [--floaty-rotate:8deg] [animation-delay:-3.1s] sm:top-6 sm:right-8" />
      <Gamepad2 className="text-fun-grape animate-floaty absolute bottom-5 left-[46%] hidden size-6 [--floaty-rotate:-8deg] [animation-delay:-0.6s] sm:block" />
    </div>
  )
}

export function HomePage() {
  const { tiles, projectCoverMode, handleTileClick, getTileStatus } = useTileManagement()
  const siteLayout = useLayoutStore(state => state.siteLayout)
  const { t } = useTranslation()
  const isHydrated = useHydrated()

  // SSR / 首屏固定 icon，避免与本地持久化布局不一致导致闪烁
  const layout: SiteLayout = isHydrated ? siteLayout : 'icon'
  const coverMode: ProjectCoverMode = isHydrated ? projectCoverMode : 'image'
  const statusGetter = isHydrated ? getTileStatus : getInitialTileStatus

  return (
    <>
      <PageContainer className="space-y-8 py-6 sm:space-y-10 sm:py-10">
        <header className="app-surface relative flex items-center gap-4 overflow-hidden px-5 py-6 sm:gap-8 sm:px-10 sm:py-10">
          <HeroDecorations />

          <div className="relative min-w-0 flex-1 space-y-3 sm:space-y-4">
            <div className="tone-chip inline-flex -rotate-2 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide">
              <Sparkles aria-hidden className="size-3.5" />
              {t('home.eyebrow', '数字后花园')}
            </div>
            <h1 className="text-rainbow w-fit text-[2.5rem] leading-[1.05] font-black tracking-tight text-balance sm:text-6xl">
              {t('home.title', 'DogeOW - 个人工具和游戏平台')}
            </h1>
            <p className="text-muted-foreground max-w-xl text-sm leading-6 text-pretty sm:text-base sm:leading-7">
              {t(
                'home.description',
                '一个以自用和测试为主的个人工具平台，欢迎来到我的数字后花园！'
              )}
            </p>
          </div>

          <div className="relative hidden shrink-0 sm:block">
            <div
              aria-hidden
              className="from-fun-sun/70 via-fun-pink/50 to-fun-sky/60 absolute inset-2 rounded-full bg-gradient-to-br blur-2xl"
            />
            <Image
              src={Logo}
              alt=""
              width={176}
              height={176}
              priority
              className="animate-floaty relative size-32 object-contain drop-shadow-[0_10px_18px_rgb(70_45_130/0.25)] [--floaty-rotate:4deg] [image-rendering:pixelated] lg:size-40"
            />
          </div>
        </header>

        <section aria-labelledby="home-tiles-heading" className="space-y-4 sm:space-y-5">
          <div className="flex items-center gap-2.5">
            <h2 id="home-tiles-heading" className="text-lg font-bold tracking-tight sm:text-xl">
              <span className="marker-underline">{t('home.section_tiles', '应用入口')}</span>
            </h2>
            <span className="bg-secondary text-secondary-foreground rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums">
              {tiles.length}
            </span>
          </div>
          <HomeTiles
            layout={layout}
            tiles={tiles}
            projectCoverMode={coverMode}
            getTileStatus={statusGetter}
            handleTileClick={handleTileClick}
          />
        </section>
      </PageContainer>

      <Footer />
    </>
  )
}

'use client'

import { useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { HomeTiles, type TileStatusGetter } from '@/components/app/HomeTiles'
import { PageContainer } from '@/components/layout'
import { useTileManagement } from '@/hooks/useTileManagement'
import { useTranslation } from '@/hooks/useTranslation'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import { FestivalCountdown } from '@/components/festival/FestivalCountdown'
import { useLayoutStore, type SiteLayout } from '@/stores/layoutStore'
import type { ProjectCoverMode } from '@/stores/projectCoverStore'

const FestivalHero = dynamic(
  () => import('@/components/festival/FestivalHero').then(mod => mod.FestivalHero),
  { ssr: false }
)
const Footer = dynamic(() => import('@/components/app/Footer'), { ssr: true })

// 首屏还不知道登录态：先不显示锁标，避免已登录用户每次打开都看到锁标闪一下
const getInitialTileStatus: TileStatusGetter = () => ({ needsLogin: false })

function useHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )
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
            <h1 className="text-foreground text-2xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
              {t('home.title', 'DogeOW - 个人工具和游戏平台')}
            </h1>
            <p className="text-muted-foreground max-w-2xl text-sm leading-6 text-pretty sm:text-base sm:leading-7">
              {t('home.description', '一个以自用和测试为主的个人工具平台')}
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

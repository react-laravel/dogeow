'use client'

import { RouteAwareAiLauncher } from '@/components/app/RouteAwareAiLauncher'
import { ScrollButton } from '@/components/display/ScrollButton'
import { usePathname } from 'next/navigation'
import { FestivalLights } from '@/components/festival/FestivalLights'
import { FestivalHangers, FestivalPageDecor } from '@/components/festival/FestivalPageDecor'
import { FestivalSurprise } from '@/components/festival/FestivalSurprise'
import { useFestivalMotionPause } from '@/hooks/useFestivalMotionPause'
import { useApplyFestivalSkin, useFestivalSkin } from '@/hooks/useFestivalSkin'

/**
 * 全站唯一页面壳层。明暗与强调色仍由 ThemeProvider 控制；
 * 节日皮肤挂在 <body> 上全站生效（见 globals.css 的 data-festival 规则）。
 */
export function LayoutRenderer({ children }: { children: React.ReactNode }) {
  const festival = useFestivalSkin()
  const { skin } = festival
  const pathname = usePathname()
  const festive = skin.id !== 'default'
  // 首页有节日横幅，其余内页用装饰层
  const showPageDecor = festive && pathname !== '/'
  useApplyFestivalSkin(festival)
  useFestivalMotionPause()

  return (
    <div className="flex h-full min-h-0 flex-col" data-theme-layout="unified">
      <header
        id="header-container"
        className="safe-area-header border-border/60 bg-background/82 supports-[backdrop-filter]:bg-background/72 sticky top-0 z-30 w-full flex-none border-b backdrop-blur-xl"
      >
        {festive && <FestivalHangers />}
        <div className="relative mx-auto flex h-full w-full max-w-[var(--content-max-width)] items-center pr-[max(var(--page-gutter),env(safe-area-inset-right))] pl-[max(var(--page-gutter),env(safe-area-inset-left))]">
          <RouteAwareAiLauncher />
        </div>
        {skin.id === 'christmas' && <FestivalLights />}
      </header>

      <main
        id="main-scroll"
        data-scroll-container
        className="relative isolate mx-auto flex min-h-0 w-full max-w-[var(--content-max-width)] flex-1 flex-col overflow-x-hidden overflow-y-auto"
      >
        {showPageDecor && <FestivalPageDecor effects={festival.effectsEnabled} />}
        {children}
      </main>

      <ScrollButton />
      <FestivalSurprise skin={skin} today={festival.today} effects={festival.effectsEnabled} />
    </div>
  )
}

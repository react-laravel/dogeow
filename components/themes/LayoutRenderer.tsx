'use client'

import { usePathname } from 'next/navigation'
import { RouteAwareAiLauncher } from '@/components/app/RouteAwareAiLauncher'
import { ScrollButton } from '@/components/display/ScrollButton'
import { FestivalLights } from '@/components/festival/FestivalLights'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'
import { cn } from '@/lib/helpers'

/**
 * 全站唯一页面壳层。明暗与强调色仍由 ThemeProvider 控制；
 * 节日皮肤只在首页覆盖配色（见 globals.css 的 data-festival 规则）。
 */
export function LayoutRenderer({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { skin } = useFestivalSkin()
  const festivalOnPage = pathname === '/' && skin.id !== 'default'

  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col',
        festivalOnPage && 'bg-background text-foreground',
        festivalOnPage && skin.dark && 'dark'
      )}
      data-theme-layout="unified"
      data-festival={festivalOnPage ? skin.id : undefined}
    >
      <header
        id="header-container"
        className="safe-area-header border-border/60 bg-background/82 supports-[backdrop-filter]:bg-background/72 sticky top-0 z-30 w-full flex-none border-b backdrop-blur-xl"
      >
        <div className="mx-auto flex h-full w-full max-w-[var(--content-max-width)] items-center pr-[max(var(--page-gutter),env(safe-area-inset-right))] pl-[max(var(--page-gutter),env(safe-area-inset-left))]">
          <RouteAwareAiLauncher />
        </div>
        {skin.id === 'christmas' && <FestivalLights />}
      </header>

      <main
        id="main-scroll"
        data-scroll-container
        className="mx-auto flex min-h-0 w-full max-w-[var(--content-max-width)] flex-1 flex-col overflow-x-hidden overflow-y-auto"
      >
        {children}
      </main>

      <ScrollButton />
    </div>
  )
}

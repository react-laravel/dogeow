'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import type { LucideIcon } from 'lucide-react'
import { FileText, MapPin, House, Bot, Database } from 'lucide-react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { PageContainer, PageTitle } from '@/components/layout'
import {
  DashboardNavItem,
  CachePanel,
  HomePanel,
  LocationPanel,
  LogPanel,
  OllamaPanel,
} from './components'
import useAuthStore from '@/stores/authStore'
import { isDashboardSection, type DashboardSection } from './types'

const NAV_ITEMS: Array<{
  key: DashboardSection
  icon: LucideIcon
  label: string
}> = [
  { key: 'home', icon: House, label: '首页' },
  { key: 'location', icon: MapPin, label: '我的位置' },
  { key: 'logs', icon: FileText, label: 'Laravel 日志' },
  { key: 'cache', icon: Database, label: '缓存管理' },
  { key: 'ollama', icon: Bot, label: 'Ollama' },
]

export default function Dashboard() {
  // 订阅 store，用户信息晚于首屏加载时也能显示管理员菜单
  const isAdmin = useAuthStore(state => Boolean(state.user?.is_admin))
  const router = useRouter()
  const searchParams = useSearchParams()

  const setActiveSection = (section: DashboardSection) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('section', section)
    router.replace(`?${params.toString()}`, { scroll: false })
  }

  const visibleNavItems = NAV_ITEMS.filter(
    item => item.key === 'home' || item.key === 'location' || isAdmin
  )

  const sectionParam = searchParams.get('section')
  const requestedSection = isDashboardSection(sectionParam) ? sectionParam : 'home'
  const activeSection = visibleNavItems.some(item => item.key === requestedSection)
    ? requestedSection
    : 'home'

  const activeNavLabel = visibleNavItems.find(n => n.key === activeSection)?.label ?? '仪表盘'

  const activeContent = (() => {
    switch (activeSection) {
      case 'home':
        return <HomePanel />
      case 'location':
        return <LocationPanel />
      case 'logs':
        return <LogPanel />
      case 'cache':
        return <CachePanel />
      case 'ollama':
        return <OllamaPanel />
    }
  })()

  const renderNavItems = (variant: 'list' | 'chip') =>
    visibleNavItems.map(item => (
      <DashboardNavItem
        key={item.key}
        icon={item.icon}
        label={item.label}
        variant={variant}
        active={activeSection === item.key}
        onSelect={() => setActiveSection(item.key)}
      />
    ))

  // 未登录时由 ProtectedRoute 负责显示加载态或跳转首页，避免停留在加载提示
  return (
    <ProtectedRoute>
      <PageContainer maxWidth="6xl">
        <div className="flex flex-col gap-4 md:flex-row md:gap-8">
          {/* 桌面：常驻侧栏；手机：横向滚动标签，无需打开侧边弹窗 */}
          <nav aria-label="仪表盘导航" className="md:w-48 md:shrink-0">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:hidden">
              {renderNavItems('chip')}
            </div>
            <div className="sticky top-4 hidden flex-col gap-1 md:flex">
              <p className="text-muted-foreground px-3 pb-2 text-xs font-semibold tracking-wide">
                仪表盘
              </p>
              {renderNavItems('list')}
            </div>
          </nav>

          <section aria-label={activeNavLabel} className="min-w-0 flex-1">
            <PageTitle className="mb-4 md:mb-6">{activeNavLabel}</PageTitle>
            {activeContent}
          </section>
        </div>
      </PageContainer>
    </ProtectedRoute>
  )
}

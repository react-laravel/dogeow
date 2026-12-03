'use client'

import { useMemo } from 'react'
import { ChevronRight, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import useFileStore from '../store/useFileStore'
import { useBreadcrumbs, type Breadcrumb } from '../hooks/useBreadcrumbs'
import BreadcrumbSkeleton from './BreadcrumbSkeleton'

export default function BreadcrumbNav() {
  const { currentFolderId, navigateToFolder } = useFileStore()

  // 使用自定义 hook 获取面包屑数据
  const { data: breadcrumbs = [], isLoading, error } = useBreadcrumbs(currentFolderId)

  // 处理导航点击
  const handleNavigate = useMemo(() => {
    return (folderId: number | null) => {
      navigateToFolder(folderId)
    }
  }, [navigateToFolder])

  // 渲染面包屑项：最后一项是当前位置，不可点击
  const renderBreadcrumbItems = useMemo(() => {
    if (!breadcrumbs.length) return null

    return breadcrumbs.map((crumb: Breadcrumb, index: number) => {
      const isCurrent = index === breadcrumbs.length - 1
      return (
        <li key={crumb.id} className="flex shrink-0 items-center">
          <ChevronRight className="text-muted-foreground mx-0.5 h-4 w-4" aria-hidden />
          {isCurrent ? (
            <span
              className="text-foreground max-w-[12rem] truncate px-2 font-medium"
              aria-current="page"
              title={crumb.name}
            >
              {crumb.name}
            </span>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-muted/50 h-9 max-w-[8rem] px-2 transition-colors"
              onClick={() => handleNavigate(crumb.id)}
              title={crumb.name}
            >
              <span className="truncate">{crumb.name}</span>
            </Button>
          )}
        </li>
      )
    })
  }, [breadcrumbs, handleNavigate])

  // 加载状态显示
  if (isLoading && currentFolderId) {
    return <BreadcrumbSkeleton />
  }

  // 错误状态显示
  if (error) {
    return (
      <div className="text-destructive mt-4 flex items-center text-sm">
        <Button variant="ghost" size="sm" className="h-9 px-2" onClick={() => handleNavigate(null)}>
          <Home className="mr-1 h-4 w-4" />
          主目录
        </Button>
        <span className="ml-2 text-xs">加载路径失败</span>
      </div>
    )
  }

  return (
    <nav aria-label="文件路径" className="mt-3 text-sm">
      {/* 路径过长时横向滚动，而不是撑破布局 */}
      <ol className="flex items-center overflow-x-auto whitespace-nowrap [scrollbar-width:none]">
        <li className="flex shrink-0 items-center">
          {breadcrumbs.length === 0 ? (
            <span className="flex items-center px-2 font-medium" aria-current="page">
              <Home className="mr-1 h-4 w-4" />
              主目录
            </span>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="hover:bg-muted/50 h-9 px-2 transition-colors"
              onClick={() => handleNavigate(null)}
            >
              <Home className="mr-1 h-4 w-4" />
              主目录
            </Button>
          )}
        </li>
        {renderBreadcrumbItems}
      </ol>
    </nav>
  )
}

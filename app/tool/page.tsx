'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import { tools, isValidToolId, resolveInitialToolId, saveLastToolId } from './tools'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { PageContainer, PageTitle } from '@/components/layout'
import { ToolSwitcher } from './components/ToolSwitcher'

// 工具选择状态管理 hook：URL ?tool= 优先，其次记住的上次工具
const useToolSelection = () => {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const urlTool = searchParams.get('tool')

  const [activeId, setActiveId] = useState(() => resolveInitialToolId(urlTool))
  const [lastUrlTool, setLastUrlTool] = useState(urlTool)

  // URL 的 ?tool= 变化（浏览器前进/后退）时同步到当前工具
  if (urlTool !== lastUrlTool) {
    setLastUrlTool(urlTool)
    if (isValidToolId(urlTool) && urlTool !== activeId) {
      setActiveId(urlTool)
    }
  }

  useEffect(() => {
    saveLastToolId(activeId)
  }, [activeId])

  const handleToolSelect = useCallback(
    (toolId: string) => {
      if (!isValidToolId(toolId) || toolId === activeId) return
      // 先切换本地状态，保证点击即时响应，再同步 URL
      setActiveId(toolId)
      router.push(`${pathname}?tool=${toolId}`, { scroll: false })
    },
    [router, pathname, activeId]
  )

  return { activeId, handleToolSelect }
}

export default function ToolPage() {
  const { activeId, handleToolSelect } = useToolSelection()

  // 根据 ID 获取当前活动工具
  const activeTool = useMemo(() => tools.find(tool => tool.id === activeId), [activeId])
  const ActiveComponent = activeTool?.component
  const ActiveIcon = activeTool?.icon

  return (
    <ProtectedRoute>
      <PageContainer>
        <div className="space-y-5">
          <ToolSwitcher tools={tools} activeId={activeId} onSelect={handleToolSelect} />

          {activeTool && ActiveComponent ? (
            <section className="space-y-5" aria-labelledby="tool-title">
              {/* 工具标题区域 */}
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {ActiveIcon && (
                    <ActiveIcon className="text-muted-foreground h-6 w-6" aria-hidden="true" />
                  )}
                  <PageTitle>
                    <span id="tool-title">{activeTool.title}</span>
                  </PageTitle>
                </div>
                <p className="text-muted-foreground text-sm">
                  <span className="bg-muted mr-2 rounded-sm px-1.5 py-0.5 text-[11px] font-medium">
                    {activeTool.category}
                  </span>
                  {activeTool.description}
                </p>
              </div>

              {/* 工具内容区域：key 保证切换工具时重新挂载 */}
              <div className="min-h-[300px]">
                <ActiveComponent key={activeTool.id} />
              </div>
            </section>
          ) : (
            <div className="flex min-h-[400px] items-center justify-center">
              <p className="text-muted-foreground text-lg">请选择一个工具开始使用</p>
            </div>
          )}
        </div>
      </PageContainer>
    </ProtectedRoute>
  )
}

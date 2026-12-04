import { useCallback, useMemo, useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { configs } from '@/app/configs'
import type { Tile } from '@/app/types'
import { useProjectCoverStore } from '@/stores/projectCoverStore'
import { useLoginTrigger } from '@/hooks/useLoginTrigger'

const isExternalHref = (href: string): boolean => /^https?:\/\//.test(href)

// 类型定义
interface TileStatus {
  readonly isProtected: boolean
  readonly needsLogin: boolean
  readonly isActive: boolean
}

export function useTileManagement() {
  const router = useRouter()
  const { projectCoverMode } = useProjectCoverStore()
  const { requireLogin, isAuthenticated } = useLoginTrigger()

  // 缓存 tiles 数据
  const tiles = useMemo(() => configs.tiles as Tile[], [])

  // 简化保护检查逻辑
  const isProtectedTile = useCallback((tile: Tile): boolean => {
    return Boolean(tile.needLogin)
  }, [])

  // 记录正在跳转的磁贴，用于在慢网络/手机上给出点击反馈
  const [isNavigating, startTransition] = useTransition()
  const [navigatingTileName, setNavigatingTileName] = useState<string | null>(null)
  const prefetchedHrefs = useRef(new Set<string>())

  // 悬停/聚焦/触摸时预取站内路由，点击后更快打开
  const prefetchTile = useCallback(
    (tile: Tile) => {
      if (isExternalHref(tile.href) || prefetchedHrefs.current.has(tile.href)) return
      if (isProtectedTile(tile) && !isAuthenticated) return

      prefetchedHrefs.current.add(tile.href)
      router.prefetch(tile.href)
    },
    [isAuthenticated, isProtectedTile, router]
  )

  // 优化导航处理
  const handleTileClick = useCallback(
    (tile: Tile) => {
      const navigate = () => {
        if (isExternalHref(tile.href)) {
          window.location.href = tile.href
          return
        }

        setNavigatingTileName(tile.name)
        startTransition(() => {
          router.push(tile.href)
        })
      }

      if (isProtectedTile(tile)) {
        requireLogin(navigate)
      } else {
        navigate()
      }
    },
    [isProtectedTile, requireLogin, router]
  )

  // 优化状态计算
  const getTileStatus = useCallback(
    (tile: Tile): TileStatus => {
      const isProtected = isProtectedTile(tile)
      const needsLogin = isProtected && !isAuthenticated

      return {
        isProtected,
        needsLogin,
        isActive: !needsLogin,
      }
    },
    [isProtectedTile, isAuthenticated]
  )

  return {
    tiles,
    projectCoverMode,
    handleTileClick,
    prefetchTile,
    pendingTileName: isNavigating ? navigatingTileName : null,
    getTileStatus,
    isAuthenticated,
  } as const
}

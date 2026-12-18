'use client'

import { configs } from '@/app/configs'
import type { Tile } from '@/app/types'
import { HomeTiles } from '@/components/app/HomeTiles'
import useAuthStore from '@/stores/authStore'
import type { SiteLayout } from '@/stores/layoutStore'
import type { ProjectCoverMode } from '@/stores/projectCoverStore'

const TILES = configs.tiles as Tile[]
const noop = () => {}

interface HomeTilesPreviewProps {
  siteLayout: SiteLayout
  projectCoverMode: ProjectCoverMode
}

/** 首页应用入口的缩小版：按首页实际宽度渲染真实组件再缩放，仅供查看，不可点击 */
export function HomeTilesPreview({ siteLayout, projectCoverMode }: HomeTilesPreviewProps) {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)

  return (
    <div
      role="img"
      aria-label="首页效果预览"
      className="border-border/70 bg-background h-56 shrink-0 overflow-hidden rounded-xl border p-3"
    >
      <div
        inert
        aria-hidden="true"
        data-testid="home-tiles-preview"
        className="mx-auto w-[min(calc(100vw-2rem),56rem)] [zoom:0.5]"
      >
        <HomeTiles
          layout={siteLayout}
          tiles={TILES}
          projectCoverMode={projectCoverMode}
          getTileStatus={tile => ({ needsLogin: Boolean(tile.needLogin) && !isAuthenticated })}
          handleTileClick={noop}
        />
      </div>
    </div>
  )
}

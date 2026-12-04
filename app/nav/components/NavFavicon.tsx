'use client'

import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/helpers'

interface NavFaviconProps {
  src?: string | null
  /** 站点地址：图标缺失或加载失败时尝试 {origin}/favicon.ico */
  url?: string
  name: string
  size?: number
  className?: string
}

/**
 * 计算图标候选地址：优先使用保存的图标，其次站点根目录的 favicon.ico
 */
export function getFaviconCandidates(src?: string | null, url?: string): string[] {
  const candidates: string[] = []
  if (src) candidates.push(src)
  if (url) {
    try {
      const { protocol, origin } = new URL(url)
      if (protocol === 'http:' || protocol === 'https:') {
        const fallback = `${origin}/favicon.ico`
        if (!candidates.includes(fallback)) candidates.push(fallback)
      }
    } catch {
      // 无效 URL 时只使用已有图标
    }
  }
  return candidates
}

/**
 * 站点图标：外链 favicon 不走 next/image 优化（避免未配置域名导致整页崩溃），
 * 依次尝试候选地址，全部失败时回退为站点名首字母。
 */
export function NavFavicon({ src, url, name, size = 28, className }: NavFaviconProps) {
  const [failed, setFailed] = useState<string[]>([])
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const current = getFaviconCandidates(src, url).find(candidate => !failed.includes(candidate))

  if (!current) {
    return (
      <span
        aria-hidden="true"
        data-testid="nav-favicon-fallback"
        className={cn(
          'text-muted-foreground flex items-center justify-center text-sm font-semibold uppercase',
          className
        )}
        style={{ width: size, height: size }}
      >
        {name.trim().charAt(0) || '?'}
      </span>
    )
  }

  return (
    <Image
      key={current}
      src={current}
      alt=""
      width={size}
      height={size}
      unoptimized
      loading="lazy"
      // 加载成功后加白色衬底：深色/透明 favicon 在暗色主题下也清晰可见（加载中不闪白块）
      className={cn(
        'rounded-[4px] object-contain',
        loadedSrc === current && 'bg-white p-px',
        className
      )}
      onLoad={() => setLoadedSrc(current)}
      onError={() => setFailed(prev => [...prev, current])}
    />
  )
}

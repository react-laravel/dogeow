import { useEffect } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import useFileStore from '../store/useFileStore'

/** 解析 ?folder= 参数，非法值视为主目录 */
export function parseFolderParam(value: string | null): number | null {
  if (!value) return null
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

/** 生成带 folder 参数的地址，保留其他参数（如 view） */
export function buildFolderHref(
  pathname: string,
  params: URLSearchParams,
  folderId: number | null
): string {
  const next = new URLSearchParams(params)
  if (folderId === null) {
    next.delete('folder')
  } else {
    next.set('folder', String(folderId))
  }
  const query = next.toString()
  return query ? `${pathname}?${query}` : pathname
}

/**
 * 当前文件夹与地址栏 ?folder= 双向同步：
 * - 刷新页面后停留在原文件夹
 * - 浏览器 / 手机返回键可以回到上一个文件夹
 */
export function useFolderUrlSync() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const urlFolderId = parseFolderParam(searchParams.get('folder'))

  // 地址栏 → store（首次进入、刷新、前进后退）
  useEffect(() => {
    if (useFileStore.getState().currentFolderId !== urlFolderId) {
      useFileStore.getState().navigateToFolder(urlFolderId)
    }
  }, [urlFolderId])

  // store → 地址栏（点击文件夹、面包屑等）
  useEffect(
    () =>
      useFileStore.subscribe((state, prev) => {
        if (state.currentFolderId === prev.currentFolderId) return
        const params = new URLSearchParams(window.location.search)
        if (parseFolderParam(params.get('folder')) === state.currentFolderId) return
        router.push(buildFolderHref(pathname, params, state.currentFolderId), { scroll: false })
      }),
    [router, pathname]
  )
}

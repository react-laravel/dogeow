import { useCallback, useMemo } from 'react'
import useSWR from 'swr'
import { get } from '@/lib/api'
import useFileStore from '../store/useFileStore'
import type { FolderNode } from '../types'

function collectNames(nodes: FolderNode[], map: Map<number, string>) {
  for (const node of nodes) {
    map.set(node.id, node.name)
    if (node.children?.length) collectNames(node.children, map)
  }
  return map
}

/**
 * 在所有文件夹中搜索时，结果可能来自其他目录。
 * 返回一个函数：给出文件的 parent_id，得到“所在位置”的文字；
 * 结果就在当前目录时返回 null（不需要额外显示）。
 */
export function useFolderLocations() {
  const searchQuery = useFileStore(state => state.searchQuery)
  const searchScope = useFileStore(state => state.searchScope)
  const currentFolderId = useFileStore(state => state.currentFolderId)
  const enabled = searchQuery.trim().length > 0 && searchScope === 'all'

  const { data: tree } = useSWR<FolderNode[]>(enabled ? '/cloud/tree' : null, get)
  const names = useMemo(() => collectNames(tree ?? [], new Map()), [tree])

  return useCallback(
    (parentId: number | null): string | null => {
      if (!enabled || parentId === currentFolderId) return null
      if (parentId === null) return '主目录'
      return names.get(parentId) ?? null
    },
    [enabled, currentFolderId, names]
  )
}

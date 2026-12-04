import useSWR, { KeyedMutator } from 'swr'
import { get } from '@/lib/api'
import { CloudFile, FolderNode } from '../types'

interface UseFileManagementProps {
  currentFolderId: number | null
  searchQuery: string
  sortField: string
  sortDirection: string
  currentView: string
  /** 搜索范围；仅在有搜索词时生效 */
  searchScope?: 'all' | 'current'
  typeFilter?: string | null
}

interface UseFileManagementReturn {
  files: CloudFile[] | undefined
  folderTree: FolderNode[] | undefined
  isLoadingFiles: boolean
  isErrorFiles: unknown
  mutateFiles: KeyedMutator<CloudFile[]>
  isLoadingTree: boolean
  isErrorTree: unknown
  isLoading: boolean
  error: unknown
}

// SWR 缓存配置
const swrOptions = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  dedupingInterval: 2000,
  errorRetryCount: 3,
}

export const useFileManagement = ({
  currentFolderId,
  searchQuery,
  sortField,
  sortDirection,
  currentView,
  searchScope = 'current',
  typeFilter = null,
}: UseFileManagementProps): UseFileManagementReturn => {
  // 构建文件列表的 SWR key
  const extraParams: Record<string, string> = {}
  if (searchQuery && searchScope === 'all') extraParams.scope = 'all'
  if (typeFilter) extraParams.type = typeFilter

  const filesKey =
    currentFolderId ||
    searchQuery ||
    sortField !== 'created_at' ||
    sortDirection !== 'desc' ||
    Object.keys(extraParams).length > 0
      ? `/cloud/files?${new URLSearchParams({
          parent_id: currentFolderId?.toString() ?? '',
          search: searchQuery,
          sort_by: sortField,
          sort_direction: sortDirection,
          ...extraParams,
        })}`
      : '/cloud/files'

  const {
    data: files,
    error: isErrorFiles,
    isLoading: isLoadingFiles,
    mutate: mutateFiles,
  } = useSWR<CloudFile[]>(filesKey, get, {
    ...swrOptions,
    keepPreviousData: true,
  })

  const {
    data: folderTree,
    error: isErrorTree,
    isLoading: isLoadingTree,
  } = useSWR<FolderNode[]>(currentView === 'tree' ? '/cloud/tree' : null, get, swrOptions)

  const isLoading = isLoadingFiles || isLoadingTree
  const error = isErrorFiles || isErrorTree

  return {
    files,
    folderTree,
    isLoadingFiles,
    isErrorFiles,
    mutateFiles,
    isLoadingTree,
    isErrorTree,
    isLoading,
    error,
  }
}

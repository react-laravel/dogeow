import { create } from 'zustand'
import { FileType, FileView, SortDirection, SortField } from '../types'

/** 搜索范围：全部文件夹或仅当前文件夹 */
export type SearchScope = 'all' | 'current'

interface FileStore {
  // 状态
  currentView: FileView
  searchQuery: string
  currentFolderId: number | null
  selectedFiles: number[]
  sortField: SortField
  sortDirection: SortDirection
  searchScope: SearchScope
  /** 按文件类型筛选，null 表示不筛选 */
  typeFilter: FileType | null

  // 动作
  setCurrentView: (view: FileView) => void
  setSearchQuery: (query: string) => void
  navigateToFolder: (folderId: number | null) => void
  setSelectedFiles: (fileIds: number[]) => void
  handleSort: (field: SortField) => void
  setSort: (field: SortField, direction: SortDirection) => void
  setSearchScope: (scope: SearchScope) => void
  setTypeFilter: (type: FileType | null) => void
}

const useFileStore = create<FileStore>(set => ({
  // 初始状态
  currentView: 'grid',
  searchQuery: '',
  currentFolderId: null,
  selectedFiles: [],
  sortField: 'created_at',
  sortDirection: 'desc',
  searchScope: 'all',
  typeFilter: null,

  // 动作
  setCurrentView: view => set({ currentView: view }),
  setSearchQuery: query => set({ searchQuery: query }),
  navigateToFolder: folderId =>
    set({
      currentFolderId: folderId,
      selectedFiles: [],
    }),
  setSelectedFiles: fileIds => set({ selectedFiles: fileIds }),
  handleSort: field =>
    set(state => {
      if (state.sortField === field) {
        return { sortDirection: state.sortDirection === 'asc' ? 'desc' : 'asc' }
      } else {
        return {
          sortField: field,
          sortDirection: 'asc',
        }
      }
    }),
  setSort: (field, direction) => set({ sortField: field, sortDirection: direction }),
  setSearchScope: scope => set({ searchScope: scope, selectedFiles: [] }),
  setTypeFilter: type => set({ typeFilter: type, selectedFiles: [] }),
}))

export default useFileStore

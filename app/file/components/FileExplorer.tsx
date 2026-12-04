'use client'

import { useEffect, useMemo, useCallback, useRef } from 'react'
import { toast } from 'sonner'
import { Loader2, AlertCircle, FolderOpen, SearchX, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import GridView from './views/GridView'
import ListView from './views/ListView'
import TreeView from './views/TreeView'
import BreadcrumbNav from './BreadcrumbNav'
import FileDropZone from './FileDropZone'
import FileDialogs from './FileDialogs'
import SelectionBar from './SelectionBar'
import UploadPanel from './UploadPanel'
import FileFilterBar, { TYPE_FILTERS } from './FileFilterBar'
import FileListSkeleton from './FileListSkeleton'
import StorageSummary from './StorageSummary'
import useFileStore from '../store/useFileStore'
import useUploadStore from '../store/useUploadStore'
import { useFileManagement } from '../hooks/useFileManagement'
import { useFolderUrlSync } from '../hooks/useFolderUrlSync'
import { useFileShortcuts } from '../hooks/useFileShortcuts'
import { useTranslation } from '@/hooks/useTranslation'
import { useSearchDebounce } from '@/hooks/useDebounce'
import { SEARCH_CONFIG } from '../constants'
import { sortFoldersFirst } from '../utils/fileList'

interface FileExplorerProps {
  className?: string
}

/** 空状态里的上传入口（带独立的文件选择框） */
function EmptyUploadButton() {
  const inputRef = useRef<HTMLInputElement>(null)
  const currentFolderId = useFileStore(state => state.currentFolderId)
  const enqueue = useUploadStore(state => state.enqueue)

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple
        aria-label="选择要上传的文件"
        onChange={e => {
          enqueue(Array.from(e.target.files ?? []), currentFolderId)
          e.target.value = ''
        }}
      />
      <Button className="h-10" onClick={() => inputRef.current?.click()}>
        <Upload className="mr-2 h-4 w-4" />
        上传文件
      </Button>
    </>
  )
}

export default function FileExplorer({ className }: FileExplorerProps) {
  const { t } = useTranslation()
  const {
    currentView,
    currentFolderId,
    searchQuery,
    setSearchQuery,
    sortField,
    sortDirection,
    searchScope,
    typeFilter,
    setTypeFilter,
  } = useFileStore()

  // 当前文件夹与地址栏 ?folder= 同步
  useFolderUrlSync()

  // 搜索请求使用防抖后的关键词，避免每次按键都请求
  const { debouncedQuery } = useSearchDebounce(
    searchQuery,
    SEARCH_CONFIG.debounceDelay,
    SEARCH_CONFIG.minQueryLength
  )

  const { files, folderTree, isLoading, error, mutateFiles } = useFileManagement({
    currentFolderId,
    searchQuery: debouncedQuery,
    sortField,
    sortDirection,
    currentView,
    searchScope,
    typeFilter,
  })

  // 使用 useCallback 优化函数引用
  const handleRefresh = useCallback(() => {
    mutateFiles()
  }, [mutateFiles])

  // 文件夹始终排在文件前面
  const orderedFiles = useMemo(() => (files ? sortFoldersFirst(files) : undefined), [files])

  useFileShortcuts(orderedFiles ?? [])

  const errorMessage = error
    ? error instanceof Error
      ? error.message
      : t('file.loading_files')
    : null

  // 只在首次加载失败时显示 toast（放在 effect 中，避免渲染期间产生副作用）
  const hasFiles = Boolean(files)
  useEffect(() => {
    if (errorMessage && !hasFiles) {
      toast.error(errorMessage)
    }
  }, [errorMessage, hasFiles])

  // 使用 useMemo 优化渲染性能
  const viewComponent = useMemo(() => {
    if (!orderedFiles) return null

    switch (currentView) {
      case 'grid':
        return <GridView files={orderedFiles} />
      case 'list':
        return <ListView files={orderedFiles} />
      case 'tree':
        return folderTree ? <TreeView folderTree={folderTree} files={orderedFiles} /> : null
      default:
        return null
    }
  }, [currentView, orderedFiles, folderTree])

  // 优化空状态显示
  const emptyStateComponent = useMemo(() => {
    if (!files || files.length > 0) return null

    const isSearching = Boolean(debouncedQuery.trim())
    const isInFolder = Boolean(currentFolderId)

    if (typeFilter && !isSearching) {
      const label = TYPE_FILTERS.find(f => f.value === typeFilter)?.label ?? typeFilter
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <SearchX className="text-muted-foreground mb-4 h-16 w-16" />
          <h3 className="text-foreground mb-2 text-lg font-medium">这里没有{label}</h3>
          <Button variant="outline" className="h-10" onClick={() => setTypeFilter(null)}>
            显示全部类型
          </Button>
        </div>
      )
    }

    if (isSearching) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <SearchX className="text-muted-foreground mb-4 h-16 w-16" />
          <h3 className="text-foreground mb-2 text-lg font-medium">
            {t('file.no_matching_files')}
          </h3>
          <p className="text-muted-foreground mb-4 text-sm">{t('file.try_different_keywords')}</p>
          <Button variant="outline" className="h-10" onClick={() => setSearchQuery('')}>
            清除搜索
          </Button>
        </div>
      )
    }

    return (
      <div className="border-muted-foreground/25 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-12 text-center">
        <FolderOpen className="text-muted-foreground mb-4 h-16 w-16" />
        <h3 className="text-foreground mb-2 text-lg font-medium">
          {isInFolder ? t('file.folder_empty') : t('file.no_files_yet')}
        </h3>
        <p className="text-muted-foreground mb-4 text-sm">
          <span className="hidden sm:inline">把文件拖到这里，或</span>点击下方按钮上传
        </p>
        <EmptyUploadButton />
      </div>
    )
  }, [files, debouncedQuery, currentFolderId, setSearchQuery, typeFilter, setTypeFilter, t])

  if (errorMessage) {
    return (
      <div className={className}>
        <div className="border-destructive/50 bg-destructive/10 flex items-center justify-between gap-2 rounded-lg border p-4">
          <div className="flex min-w-0 items-center gap-2">
            <AlertCircle className="text-destructive h-4 w-4 shrink-0" />
            <span className="text-destructive text-sm">{errorMessage}</span>
          </div>
          <Button variant="outline" size="sm" className="h-9 shrink-0" onClick={handleRefresh}>
            重试
          </Button>
        </div>
      </div>
    )
  }

  // 加载状态优化
  if (isLoading && !files) {
    return (
      <div className={className}>
        <FileListSkeleton view={currentView} />
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="mt-3 flex min-h-9 items-center justify-between gap-3">
        {/* 不在树形视图时显示面包屑导航 */}
        <div className="min-w-0 flex-1">{currentView !== 'tree' && <BreadcrumbNav />}</div>
        <StorageSummary />
      </div>

      <FileFilterBar />

      <SelectionBar files={orderedFiles ?? []} />

      <FileDropZone>
        <div className="relative mt-3 min-h-48">
          {/* 显示加载指示器（当有数据时的刷新状态） */}
          {isLoading && files && (
            <div className="absolute top-0 right-0 z-10">
              <Loader2 className="text-primary h-4 w-4 animate-spin" />
            </div>
          )}

          {/* 根据当前视图显示不同的组件 */}
          {viewComponent}

          {/* 空状态显示（树形视图由 TreeView 处理） */}
          {currentView !== 'tree' ? emptyStateComponent : null}
        </div>
      </FileDropZone>

      <FileDialogs files={orderedFiles ?? []} />
      <UploadPanel />
    </div>
  )
}

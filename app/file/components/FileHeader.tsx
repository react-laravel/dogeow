'use client'

import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, FolderPlus, Upload, Loader2, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import useFileStore from '../store/useFileStore'
import { useCreateFolder, useFileUpload } from '../hooks/useFileOperations'
import { useSearchDebounce } from '@/hooks/useDebounce'
import { SEARCH_CONFIG } from '../constants'
import SortMenu from './SortMenu'
import { FILE_SEARCH_INPUT_ID } from '../hooks/useFileShortcuts'

export default function FileHeader() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { searchQuery, setSearchQuery } = useFileStore()

  const createFolderHook = useCreateFolder()
  const fileUploadHook = useFileUpload()

  // 使用防抖搜索
  const { isSearching } = useSearchDebounce(
    searchQuery,
    SEARCH_CONFIG.debounceDelay,
    SEARCH_CONFIG.minQueryLength
  )

  // 渲染新建文件夹对话框
  const renderCreateFolderDialog = () => (
    <Dialog open={createFolderHook.isDialogOpen} onOpenChange={createFolderHook.setIsDialogOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9" title="新建文件夹">
          <FolderPlus className="mr-2 h-4 w-4" />
          新建
        </Button>
      </DialogTrigger>
      <DialogContent>
        {/* 使用表单，支持按回车直接创建 */}
        <form
          onSubmit={e => {
            e.preventDefault()
            if (createFolderHook.folderName.trim() && !createFolderHook.isLoading) {
              void createFolderHook.handleSubmit()
            }
          }}
        >
          <DialogHeader>
            <DialogTitle>新建文件夹</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="folder-name">文件夹名称 *</Label>
              <Input
                id="folder-name"
                placeholder="请输入文件夹名称"
                autoFocus
                value={createFolderHook.folderName}
                onChange={e => createFolderHook.setFolderName(e.target.value)}
                disabled={createFolderHook.isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="folder-description">描述 (可选)</Label>
              <Textarea
                id="folder-description"
                placeholder="请输入文件夹描述"
                value={createFolderHook.folderDescription}
                onChange={e => createFolderHook.setFolderDescription(e.target.value)}
                disabled={createFolderHook.isLoading}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={createFolderHook.isLoading}>
                取消
              </Button>
            </DialogClose>
            <Button
              type="submit"
              disabled={!createFolderHook.folderName.trim() || createFolderHook.isLoading}
            >
              {createFolderHook.isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              创建
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      {/* 搜索框 */}
      <div className="relative max-w-md flex-1">
        <Search className="text-muted-foreground absolute top-2.5 left-2.5 h-4 w-4" />
        {isSearching ? (
          <Loader2 className="text-muted-foreground absolute top-2.5 right-2.5 h-4 w-4 animate-spin" />
        ) : (
          searchQuery && (
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground absolute top-0 right-0 flex h-9 w-9 items-center justify-center"
              onClick={() => setSearchQuery('')}
              aria-label="清除搜索"
            >
              <X className="h-4 w-4" />
            </button>
          )
        )}
        <Input
          id={FILE_SEARCH_INPUT_ID}
          type="search"
          placeholder="搜索文件和文件夹..."
          aria-label="搜索文件和文件夹"
          aria-keyshortcuts="/"
          className={`h-9 pl-8 ${isSearching || searchQuery ? 'pr-9' : ''} [&::-webkit-search-cancel-button]:hidden`}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
      </div>

      {/* 操作按钮组 */}
      <div className="flex items-center gap-2">
        {/* 新建文件夹 */}
        {renderCreateFolderDialog()}

        {/* 文件上传 */}
        <input
          ref={fileInputRef}
          type="file"
          hidden
          aria-label="上传文件"
          onChange={fileUploadHook.handleFileUpload}
          multiple
        />
        <Button
          variant="outline"
          size="sm"
          className="relative h-9"
          title="上传文件"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="mr-2 h-4 w-4" />
          上传
        </Button>

        {/* 排序（批量删除等操作已移到多选操作栏） */}
        <SortMenu />
      </div>
    </div>
  )
}

'use client'

import { CheckSquare, Download, FolderInput, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import useFileStore from '../store/useFileStore'
import useFileActionStore from '../store/useFileActionStore'
import { downloadFilesSequentially } from '../utils/download'
import type { CloudFile } from '../types'

/** 多选后出现的批量操作栏：全选、移动、删除、取消选择。 */
export default function SelectionBar({ files }: { files: CloudFile[] }) {
  const selectedFiles = useFileStore(state => state.selectedFiles)
  const setSelectedFiles = useFileStore(state => state.setSelectedFiles)
  const { requestDelete, requestMove } = useFileActionStore()

  if (selectedFiles.length === 0) return null

  const selected = files.filter(f => selectedFiles.includes(f.id))
  const allSelected = files.length > 0 && selected.length === files.length
  // 文件夹不能直接下载，只下载选中的文件
  const downloadable = selected.filter(f => !f.is_folder)

  return (
    <div
      role="toolbar"
      aria-label="批量操作"
      className="bg-card/95 sticky top-0 z-20 mt-3 flex items-center gap-1 rounded-lg border px-1 py-1 shadow-sm backdrop-blur"
    >
      <Button
        variant="ghost"
        size="icon"
        className="h-10 w-10 shrink-0"
        onClick={() => setSelectedFiles([])}
        aria-label="取消选择"
        aria-keyshortcuts="Escape"
      >
        <X className="h-4 w-4" />
      </Button>
      <span className="min-w-0 flex-1 truncate text-sm font-medium" aria-live="polite">
        已选 {selectedFiles.length} 项
      </span>
      <Button
        variant="ghost"
        size="sm"
        className="h-10 px-2 sm:px-3"
        onClick={() => setSelectedFiles(allSelected ? [] : files.map(f => f.id))}
      >
        <CheckSquare className="h-4 w-4 sm:mr-1" />
        <span className="hidden sm:inline">{allSelected ? '全不选' : '全选'}</span>
        <span className="sr-only sm:hidden">{allSelected ? '全不选' : '全选'}</span>
      </Button>
      {downloadable.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          className="h-10 px-2 sm:px-3"
          onClick={() => void downloadFilesSequentially(downloadable)}
          aria-label={`下载 ${downloadable.length} 个文件`}
        >
          <Download className="h-4 w-4 sm:mr-1" />
          <span className="hidden sm:inline">下载</span>
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        className="h-10 px-2 sm:px-3"
        onClick={() => requestMove(selected)}
        disabled={selected.length === 0}
      >
        <FolderInput className="mr-1 h-4 w-4" />
        移动
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive hover:text-destructive h-10 px-2 sm:px-3"
        aria-keyshortcuts="Delete"
        onClick={() => requestDelete(selected)}
        disabled={selected.length === 0}
      >
        <Trash2 className="mr-1 h-4 w-4" />
        删除
      </Button>
    </div>
  )
}

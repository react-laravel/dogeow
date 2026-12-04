'use client'

import {
  Download,
  Eye,
  FolderInput,
  FolderOpen,
  FolderSearch,
  MoreVertical,
  Pencil,
  Trash2,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/helpers'
import useFileActionStore from '../store/useFileActionStore'
import useFileStore from '../store/useFileStore'
import { downloadWithToast } from '../utils/download'
import type { CloudFile } from '../types'

interface FileActionsMenuProps {
  file: CloudFile
  className?: string
}

/** 单个文件 / 文件夹的操作菜单，网格与列表视图共用。 */
export function FileActionsMenu({ file, className }: FileActionsMenuProps) {
  const { openPreview, openEdit, requestDelete, requestMove } = useFileActionStore()
  const navigateToFolder = useFileStore(state => state.navigateToFolder)
  const currentFolderId = useFileStore(state => state.currentFolderId)
  const setSearchQuery = useFileStore(state => state.setSearchQuery)

  // 搜索结果来自其他目录时，可以跳到它所在的文件夹
  const openContainingFolder = () => {
    setSearchQuery('')
    navigateToFolder(file.parent_id)
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
        <Button
          variant="ghost"
          size="icon"
          className={cn('h-10 w-10', className)}
          aria-label={`${file.name} 的更多操作`}
          title="更多操作"
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={e => e.stopPropagation()}>
        {file.is_folder ? (
          <DropdownMenuItem onSelect={() => navigateToFolder(file.id)}>
            <FolderOpen className="mr-2 h-4 w-4" />
            打开
          </DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuItem onSelect={() => openPreview(file)}>
              <Eye className="mr-2 h-4 w-4" />
              预览
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => downloadWithToast(file)}>
              <Download className="mr-2 h-4 w-4" />
              下载
            </DropdownMenuItem>
          </>
        )}
        {file.parent_id !== currentFolderId && (
          <DropdownMenuItem onSelect={openContainingFolder}>
            <FolderSearch className="mr-2 h-4 w-4" />
            打开所在文件夹
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => openEdit(file)}>
          <Pencil className="mr-2 h-4 w-4" />
          重命名
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => requestMove([file])}>
          <FolderInput className="mr-2 h-4 w-4" />
          移动到…
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-destructive focus:text-destructive"
          onSelect={() => requestDelete([file])}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          删除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

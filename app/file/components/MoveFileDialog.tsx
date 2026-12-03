'use client'

import { useMemo, useState } from 'react'
import useSWR from 'swr'
import { Folder, Home, Loader2 } from 'lucide-react'
import { get } from '@/lib/api'
import { cn } from '@/lib/helpers'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { flattenFolderTree } from '../utils/fileList'
import type { CloudFile, FolderNode } from '../types'

interface MoveFileDialogProps {
  files: CloudFile[] | null
  isMoving: boolean
  onConfirm: (targetFolderId: number | null) => void
  onClose: () => void
}

const ROOT = 'root' as const

/** 选择目标文件夹后移动；触屏设备无法拖拽，这是移动的主要入口。 */
export function MoveFileDialog({ files, isMoving, onConfirm, onClose }: MoveFileDialogProps) {
  const open = Boolean(files?.length)
  const { data: tree, isLoading } = useSWR<FolderNode[]>(open ? '/cloud/tree' : null, get)
  const [target, setTarget] = useState<number | typeof ROOT | null>(null)

  const movingFolderIds = useMemo(
    () => new Set((files ?? []).filter(f => f.is_folder).map(f => f.id)),
    [files]
  )
  const options = useMemo(
    () => flattenFolderTree(tree ?? [], movingFolderIds),
    [tree, movingFolderIds]
  )

  // 全部文件已在所选目录中时，移动没有意义
  const sameParent = (id: number | null) => (files ?? []).every(f => f.parent_id === id)
  const targetId = target === ROOT ? null : target
  const canConfirm = target !== null && !sameParent(targetId) && !isMoving

  const handleOpenChange = (next: boolean) => {
    if (!next && !isMoving) {
      setTarget(null)
      onClose()
    }
  }

  const optionClass = (selected: boolean, disabled: boolean) =>
    cn(
      'flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-left text-sm transition-colors',
      selected ? 'bg-primary/15 text-primary font-medium' : 'hover:bg-muted',
      disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent'
    )

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>移动到</DialogTitle>
          <DialogDescription>
            {files?.length === 1 ? `移动“${files[0].name}”` : `移动 ${files?.length ?? 0} 个项目`}
          </DialogDescription>
        </DialogHeader>
        <div
          className="max-h-[50vh] space-y-0.5 overflow-y-auto"
          role="listbox"
          aria-label="目标文件夹"
        >
          <button
            type="button"
            role="option"
            aria-selected={target === ROOT}
            className={optionClass(target === ROOT, false)}
            onClick={() => setTarget(ROOT)}
          >
            <Home className="h-4 w-4 shrink-0" />
            主目录
          </button>
          {isLoading && (
            <div className="text-muted-foreground flex items-center gap-2 px-3 py-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              正在加载文件夹…
            </div>
          )}
          {options.map(option => (
            <button
              key={option.id}
              type="button"
              role="option"
              aria-selected={target === option.id}
              aria-disabled={option.disabled}
              disabled={option.disabled}
              className={optionClass(target === option.id, option.disabled)}
              style={{ paddingLeft: `${0.75 + option.depth * 1.25}rem` }}
              onClick={() => setTarget(option.id)}
            >
              <Folder className="h-4 w-4 shrink-0 text-yellow-500" />
              <span className="truncate">{option.name}</span>
            </button>
          ))}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)} disabled={isMoving}>
            取消
          </Button>
          <Button onClick={() => onConfirm(targetId)} disabled={!canConfirm} loading={isMoving}>
            移动到此处
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

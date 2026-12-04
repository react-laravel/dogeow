import React, { memo } from 'react'
import { cn } from '@/lib/helpers'
import { FileIcon } from '../utils/fileIcons'
import { formatDate } from '../utils/dateUtils'
import { formatFileSize } from '@/app/file/constants'
import { FileActionsMenu } from '@/app/file/components/FileActionsMenu'
import type { CloudFile } from '@/app/file/types'

interface FileGridItemProps {
  file: CloudFile
  isSelected: boolean
  onSelect: (fileId: number, event: React.MouseEvent) => void
  onClick: (file: CloudFile) => void
  onDragStart?: (file: CloudFile, event: React.DragEvent) => void
  /** 在所有文件夹中搜索时，结果所在的文件夹名 */
  location?: string | null
}

export const FileGridItem = memo<FileGridItemProps>(
  ({ file, isSelected, onSelect, onClick, onDragStart, location }) => {
    const handleDragStart = (event: React.DragEvent) => {
      if (onDragStart) {
        onDragStart(file, event)
      } else {
        event.dataTransfer.setData('text/plain', file.id.toString())
        event.dataTransfer.effectAllowed = 'move'
      }
    }

    return (
      <div
        className={cn(
          'group relative flex cursor-pointer flex-col items-center rounded-lg border px-3 pt-8 pb-3 shadow-sm transition-colors',
          'bg-card hover:bg-accent/50 border-border',
          isSelected && 'ring-primary border-primary bg-primary/5 ring-2'
        )}
        draggable={!file.is_folder}
        onDragStart={handleDragStart}
      >
        <button
          type="button"
          className="focus-visible:ring-primary absolute inset-0 z-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          onClick={() => onClick(file)}
          aria-label={`${file.is_folder ? '打开文件夹' : '预览文件'}：${file.name}`}
        />
        {/* 复选框放在卡片角落，避免压住缩略图；热区 40px 便于触控 */}
        <label
          className="absolute top-0 left-0 z-20 flex h-10 w-10 cursor-pointer items-center justify-center"
          onClick={e => e.stopPropagation()}
        >
          <input
            type="checkbox"
            className="border-primary h-4 w-4 rounded-sm border"
            checked={isSelected}
            readOnly
            onClick={e => onSelect(file.id, e)}
            aria-label={`选择 ${file.name}`}
          />
        </label>
        <div className="pointer-events-none relative z-10">
          <FileIcon file={file} />
        </div>
        <div className="pointer-events-none relative z-10 mt-2 w-full min-w-0 text-center">
          <p className="text-foreground truncate text-sm font-medium" title={file.name}>
            {file.name}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {file.is_folder ? '文件夹' : formatFileSize(file.size)}
            <span className="hidden sm:inline"> · {formatDate(file.created_at)}</span>
          </p>
          {location && (
            <p className="text-primary/80 truncate text-xs" title={`位于 ${location}`}>
              位于 {location}
            </p>
          )}
        </div>
        <FileActionsMenu file={file} className="absolute top-0 right-0 z-20" />
      </div>
    )
  }
)

FileGridItem.displayName = 'FileGridItem'

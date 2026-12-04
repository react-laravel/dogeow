'use client'

import { useState, useCallback } from 'react'
import { useMoveFiles } from '@/app/file/hooks/useFileOperations'
import { useItemActivation } from '@/app/file/hooks/useItemActivation'
import { useFolderLocations } from '@/app/file/hooks/useFolderLocations'
import { FileGridItem } from './grid/components/FileGridItem'
import useFileStore from '@/app/file/store/useFileStore'
import type { CloudFile } from '@/app/file/types'

interface GridViewProps {
  files: CloudFile[]
}

export default function GridView({ files }: GridViewProps) {
  const selectedFiles = useFileStore(state => state.selectedFiles)
  const { activate, toggleSelection } = useItemActivation()
  const { moveFiles } = useMoveFiles()
  const getLocation = useFolderLocations()

  const [dragOverFolderId, setDragOverFolderId] = useState<number | null>(null)

  const handleDragStart = useCallback((file: CloudFile, event: React.DragEvent) => {
    event.dataTransfer.setData('text/plain', file.id.toString())
    event.dataTransfer.effectAllowed = 'move'
  }, [])

  const handleFileDragOver = useCallback(
    (folderId: number) => (event: React.DragEvent) => {
      // 从系统拖入的文件交给外层的拖拽上传区域处理
      if (event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      event.stopPropagation()
      event.dataTransfer.dropEffect = 'move'
      setDragOverFolderId(folderId)
    },
    []
  )

  const handleFileDragLeave = useCallback((event: React.DragEvent) => {
    // 只有当真正离开文件夹时才重置
    const relatedTarget = event.relatedTarget as HTMLElement | null
    if (!relatedTarget || !event.currentTarget.contains(relatedTarget)) {
      setDragOverFolderId(null)
    }
  }, [])

  const handleFileDrop = useCallback(
    (targetFolder: CloudFile) => async (event: React.DragEvent) => {
      if (event.dataTransfer.types.includes('Files')) return
      event.preventDefault()
      event.stopPropagation()
      setDragOverFolderId(null)

      const fileId = parseInt(event.dataTransfer.getData('text/plain'), 10)
      // 不能将文件夹移动到自身
      if (isNaN(fileId) || fileId === targetFolder.id) return

      // 移动文件到目标文件夹
      await moveFiles([fileId], targetFolder.id)
    },
    [moveFiles]
  )

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {files.map(file => (
        <div
          key={file.id}
          onDragOver={file.is_folder ? handleFileDragOver(file.id) : undefined}
          onDragLeave={file.is_folder ? handleFileDragLeave : undefined}
          onDrop={file.is_folder ? handleFileDrop(file) : undefined}
          className={
            file.is_folder && dragOverFolderId === file.id
              ? 'ring-primary rounded-lg ring-2 ring-offset-2'
              : ''
          }
        >
          <FileGridItem
            file={file}
            isSelected={selectedFiles.includes(file.id)}
            onSelect={toggleSelection}
            onClick={activate}
            onDragStart={handleDragStart}
            location={getLocation(file.parent_id)}
          />
        </div>
      ))}
    </div>
  )
}

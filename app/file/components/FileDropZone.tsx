'use client'

import { useCallback, useRef, useState, type ReactNode } from 'react'
import { UploadCloud } from 'lucide-react'
import useFileStore from '../store/useFileStore'
import useUploadStore from '../store/useUploadStore'

/** 只响应从系统拖入的文件，站内拖拽移动不触发上传遮罩。 */
export function isExternalFileDrag(event: React.DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files')
}

/** 拖拽上传区域：把文件拖到当前目录即可上传。 */
export default function FileDropZone({ children }: { children: ReactNode }) {
  const [isDragging, setIsDragging] = useState(false)
  const depth = useRef(0)
  const currentFolderId = useFileStore(state => state.currentFolderId)
  const enqueue = useUploadStore(state => state.enqueue)

  const handleDragEnter = useCallback((event: React.DragEvent) => {
    if (!isExternalFileDrag(event)) return
    event.preventDefault()
    depth.current += 1
    setIsDragging(true)
  }, [])

  const handleDragOver = useCallback((event: React.DragEvent) => {
    if (!isExternalFileDrag(event)) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }, [])

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    if (!isExternalFileDrag(event)) return
    depth.current = Math.max(0, depth.current - 1)
    if (depth.current === 0) setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      if (!isExternalFileDrag(event)) return
      event.preventDefault()
      depth.current = 0
      setIsDragging(false)
      enqueue(Array.from(event.dataTransfer.files), currentFolderId)
    },
    [enqueue, currentFolderId]
  )

  return (
    <div
      className="relative"
      data-testid="file-drop-zone"
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}
      {isDragging && (
        <div
          className="border-primary bg-background/80 pointer-events-none absolute inset-0 z-30 flex min-h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed backdrop-blur-sm"
          role="status"
        >
          <UploadCloud className="text-primary mb-2 h-10 w-10" />
          <p className="font-medium">松开即可上传到当前文件夹</p>
        </div>
      )}
    </div>
  )
}

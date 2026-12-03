import React, { memo } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { PreviewContent } from './PreviewContent'
import type { PreviewType } from '../utils/previewTypes'
import type { CloudFile } from '@/app/file/types'

interface FilePreviewDialogProps {
  file: CloudFile | null
  previewType: PreviewType | null
  previewUrl: string | null
  previewContent: string | null
  onClose: () => void
  onDownload: (file: CloudFile) => void
  /** 上一个 / 下一个可预览文件（没有时不显示按钮） */
  onPrev?: () => void
  onNext?: () => void
  /** 例如 “2 / 5” */
  position?: string
}

export const FilePreviewDialog = memo<FilePreviewDialogProps>(
  ({
    file,
    previewType,
    previewUrl,
    previewContent,
    onClose,
    onDownload,
    onPrev,
    onNext,
    position,
  }) => {
    if (!file) return null

    // 方向键切换文件；文本框内的方向键保持原样
    const handleKeyDown = (event: React.KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement)
        return
      if (event.key === 'ArrowLeft' && onPrev) {
        event.preventDefault()
        onPrev()
      } else if (event.key === 'ArrowRight' && onNext) {
        event.preventDefault()
        onNext()
      }
    }

    return (
      <Dialog open={!!file} onOpenChange={open => !open && onClose()}>
        <DialogContent className="max-w-3xl overflow-x-hidden" onKeyDown={handleKeyDown}>
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-2 pr-10">
              <span className="min-w-0 truncate">{file.name}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDownload(file)}
                className="h-9 shrink-0"
              >
                <Download className="mr-2 h-4 w-4" />
                下载
              </Button>
            </DialogTitle>
          </DialogHeader>
          <div className="flex min-h-[50vh] w-full max-w-full min-w-0 items-center justify-center overflow-x-hidden py-4 sm:min-h-[60vh]">
            <PreviewContent
              previewType={previewType}
              previewUrl={previewUrl}
              previewContent={previewContent}
              previewFile={file}
              onDownload={onDownload}
            />
          </div>
          {(onPrev || onNext) && (
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                className="h-11 min-w-11 sm:h-9"
                onClick={onPrev}
                disabled={!onPrev}
                aria-label="上一个文件"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">上一个</span>
              </Button>
              <span className="text-muted-foreground text-sm tabular-nums">{position}</span>
              <Button
                variant="outline"
                className="h-11 min-w-11 sm:h-9"
                onClick={onNext}
                disabled={!onNext}
                aria-label="下一个文件"
              >
                <span className="hidden sm:inline">下一个</span>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    )
  }
)

FilePreviewDialog.displayName = 'FilePreviewDialog'

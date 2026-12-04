'use client'

import { useCallback, useEffect } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import useFileActionStore from '../store/useFileActionStore'
import useFileStore from '../store/useFileStore'
import { useDeleteFiles, useMoveFiles } from '../hooks/useFileOperations'
import { useFileEdit } from '../hooks/useFileEdit'
import { downloadWithToast } from '../utils/download'
import { getPreviewSiblings } from '../utils/fileList'
import { useFilePreview } from './views/grid/hooks/useFilePreview'
import { FilePreviewDialog } from './views/grid/components/FilePreviewDialog'
import { EditFileDialog } from './views/grid/components/EditFileDialog'
import { MoveFileDialog } from './MoveFileDialog'
import type { CloudFile } from '../types'

/** 所有视图共用的预览 / 编辑 / 删除确认 / 移动对话框。 */
export default function FileDialogs({ files }: { files: CloudFile[] }) {
  const {
    previewTarget,
    editTarget,
    deleteTargets,
    moveTargets,
    openPreview,
    closePreview: clearPreviewTarget,
    closeEdit,
    closeDelete,
    closeMove,
  } = useFileActionStore()

  const { previewFile, previewType, previewUrl, previewContent, previewItem, closePreview } =
    useFilePreview()
  const edit = useFileEdit()
  const { deleteFiles, isDeleting } = useDeleteFiles()
  const { moveFiles, isMoving } = useMoveFiles()

  const { setEditingFile } = edit

  // 订阅对话框目标的变化：预览目标变化时加载预览，编辑目标变化时填充表单
  useEffect(
    () =>
      useFileActionStore.subscribe((state, prevState) => {
        if (state.previewTarget !== prevState.previewTarget) {
          if (state.previewTarget) {
            void previewItem(state.previewTarget)
          } else {
            closePreview()
          }
        }
        if (state.editTarget && state.editTarget !== prevState.editTarget) {
          setEditingFile(state.editTarget)
        }
      }),
    [previewItem, closePreview, setEditingFile]
  )

  const { prev, next, position } = getPreviewSiblings(files, previewTarget)

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTargets) return
    await deleteFiles(deleteTargets.map(f => f.id))
    closeDelete()
  }, [deleteTargets, deleteFiles, closeDelete])

  const handleConfirmMove = useCallback(
    async (targetFolderId: number | null) => {
      if (!moveTargets) return
      const ids = moveTargets.map(f => f.id)
      const moved = await moveFiles(ids, targetFolderId)
      if (moved) {
        const { selectedFiles, setSelectedFiles } = useFileStore.getState()
        setSelectedFiles(selectedFiles.filter(id => !ids.includes(id)))
        closeMove()
      }
    },
    [moveTargets, moveFiles, closeMove]
  )

  const deleteCount = deleteTargets?.length ?? 0
  const hasFolder = deleteTargets?.some(f => f.is_folder) ?? false

  return (
    <>
      <FilePreviewDialog
        file={previewFile}
        previewType={previewType}
        previewUrl={previewUrl}
        previewContent={previewContent}
        onClose={clearPreviewTarget}
        onDownload={downloadWithToast}
        onPrev={prev ? () => openPreview(prev) : undefined}
        onNext={next ? () => openPreview(next) : undefined}
        position={position}
      />

      <EditFileDialog
        file={edit.open ? editTarget : null}
        fileName={edit.fileName}
        fileDescription={edit.fileDescription}
        onFileNameChange={edit.setFileName}
        onFileDescriptionChange={edit.setFileDescription}
        onSave={edit.updateFile}
        isSaving={edit.isSaving}
        onClose={() => {
          edit.closeEditDialog()
          closeEdit()
        }}
      />

      {/* 删除确认：危险操作使用红色按钮 */}
      <AlertDialog
        open={deleteCount > 0}
        onOpenChange={open => !open && !isDeleting && closeDelete()}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteCount === 1
                ? `删除“${deleteTargets?.[0]?.name}”？`
                : `删除 ${deleteCount} 个项目？`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {hasFolder ? '文件夹内的所有内容也会一起删除，此操作无法撤销。' : '删除后无法恢复。'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: 'destructive' })}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? '删除中…' : '删除'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <MoveFileDialog
        files={moveTargets}
        isMoving={isMoving}
        onConfirm={handleConfirmMove}
        onClose={closeMove}
      />
    </>
  )
}

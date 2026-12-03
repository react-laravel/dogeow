import { useState, useCallback, useMemo } from 'react'
import { toast } from 'sonner'
import { useSWRConfig } from 'swr'
import useSWRMutation from 'swr/mutation'
import { post, patch, del, handleApiError } from '@/lib/api'
import useFileStore from '../store/useFileStore'
import { isCloudFileCacheKey } from '../services/cache'
import useUploadStore from '../store/useUploadStore'

// 自定义 Hook: 文件夹创建
export function useCreateFolder() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [folderDescription, setFolderDescription] = useState('')
  const { mutate } = useSWRConfig()
  const { currentFolderId } = useFileStore()

  const { trigger: createFolder, isMutating } = useSWRMutation(
    '/cloud/folders',
    async (
      url,
      { arg }: { arg: { name: string; parent_id: number | null; description: string } }
    ) => {
      return await post(url, arg)
    },
    {
      onSuccess: () => {
        // 刷新文件列表
        void mutate(isCloudFileCacheKey)
        toast.success('文件夹创建成功')
        resetForm()
        setIsDialogOpen(false)
      },
      onError: error => {
        handleApiError(error)
      },
    }
  )

  const resetForm = useCallback(() => {
    setFolderName('')
    setFolderDescription('')
  }, [])

  const handleSubmit = useCallback(async () => {
    if (!folderName.trim()) {
      toast.error('请输入文件夹名称')
      return
    }

    await createFolder({
      name: folderName.trim(),
      parent_id: currentFolderId,
      description: folderDescription.trim() || '',
    })
  }, [folderName, folderDescription, currentFolderId, createFolder])

  const handleDialogOpenChange = useCallback(
    (open: boolean) => {
      setIsDialogOpen(open)
      if (!open) {
        resetForm()
      }
    },
    [resetForm]
  )

  return {
    isDialogOpen,
    setIsDialogOpen: handleDialogOpenChange,
    folderName,
    setFolderName,
    folderDescription,
    setFolderDescription,
    handleSubmit,
    isLoading: isMutating,
  }
}

// 自定义 Hook: 文件上传
// 上传交给 useUploadStore 排队执行（逐文件进度、失败原因与重试见 UploadPanel）。
// 本地校验不通过的文件单独标记失败，不再拦截整批上传。
export function useFileUpload() {
  const { currentFolderId } = useFileStore()
  const enqueue = useUploadStore(state => state.enqueue)
  const tasks = useUploadStore(state => state.tasks)

  const isUploading = tasks.some(t => t.status === 'uploading' || t.status === 'pending')
  const uploadProgress = useMemo(
    () =>
      Object.fromEntries(
        tasks
          .filter(t => t.status === 'uploading' || t.status === 'pending')
          .map(t => [t.file.name, t.progress])
      ) as Record<string, number>,
    [tasks]
  )

  const uploadFiles = useCallback(
    (files: File[]) => enqueue(files, currentFolderId),
    [enqueue, currentFolderId]
  )

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files
      if (!files || files.length === 0) {
        return
      }
      uploadFiles(Array.from(files))
      // 清空文件输入，允许再次选择同一文件
      event.target.value = ''
    },
    [uploadFiles]
  )

  return {
    handleFileUpload,
    uploadFiles,
    isUploading,
    uploadProgress,
  }
}

// 自定义 Hook: 文件删除
export function useDeleteFiles() {
  const [isDeleting, setIsDeleting] = useState(false)
  const { mutate } = useSWRConfig()
  const { selectedFiles, setSelectedFiles } = useFileStore()

  const deleteFiles = useCallback(
    async (ids: number[]) => {
      if (ids.length === 0) return

      setIsDeleting(true)
      try {
        // 并行删除所有选中的文件
        const deletePromises = ids.map(async id => {
          try {
            await del(`/cloud/files/${id}`)
            return { success: true, id }
          } catch (error) {
            return { success: false, id, error }
          }
        })

        const results = await Promise.allSettled(deletePromises)
        const successful = results.filter(
          result => result.status === 'fulfilled' && result.value.success
        ).length
        const failed = results.length - successful

        // 刷新文件列表
        void mutate(isCloudFileCacheKey)

        if (successful > 0) {
          toast.success(
            failed > 0
              ? `已删除 ${successful} 个项目，${failed} 个失败`
              : successful > 1
                ? `已删除 ${successful} 个项目`
                : '删除成功'
          )
        }

        if (failed > 0 && successful === 0) {
          toast.error('删除失败')
        }

        // 只取消成功删除的项目，保留失败项和请求期间用户新选中的项目。
        const deletedIds = new Set(
          results.flatMap(result =>
            result.status === 'fulfilled' && result.value.success ? [result.value.id] : []
          )
        )
        setSelectedFiles(useFileStore.getState().selectedFiles.filter(id => !deletedIds.has(id)))
      } catch (error) {
        handleApiError(error)
      } finally {
        setIsDeleting(false)
      }
    },
    [mutate, setSelectedFiles]
  )

  const deleteSelectedFiles = useCallback(
    () => deleteFiles(selectedFiles),
    [deleteFiles, selectedFiles]
  )

  const deleteFile = useCallback(
    async (fileId: number) => {
      try {
        await del(`/cloud/files/${fileId}`)
        // 刷新文件列表
        void mutate(isCloudFileCacheKey)
        toast.success('删除成功')
      } catch (error) {
        handleApiError(error)
      }
    },
    [mutate]
  )

  return {
    deleteFiles,
    deleteSelectedFiles,
    deleteFile,
    isDeleting,
  }
}

// 自定义 Hook: 文件重命名
export function useRenameFile() {
  const [isRenaming, setIsRenaming] = useState(false)
  const { mutate } = useSWRConfig()

  const renameFile = useCallback(
    async (fileId: number, newName: string) => {
      if (!newName.trim()) {
        toast.error('请输入新的文件名')
        return false
      }

      setIsRenaming(true)
      try {
        await patch(`/cloud/files/${fileId}`, { name: newName.trim() })

        // 刷新文件列表
        void mutate(isCloudFileCacheKey)
        toast.success('重命名成功')
        return true
      } catch (error) {
        handleApiError(error)
        return false
      } finally {
        setIsRenaming(false)
      }
    },
    [mutate]
  )

  return {
    renameFile,
    isRenaming,
  }
}

// 自定义 Hook: 文件移动
export function useMoveFiles() {
  const [isMoving, setIsMoving] = useState(false)
  const { mutate } = useSWRConfig()

  const moveFiles = useCallback(
    async (fileIds: number[], targetFolderId: number | null) => {
      if (fileIds.length === 0) return false

      setIsMoving(true)
      try {
        await post('/cloud/files/move', {
          file_ids: fileIds,
          target_folder_id: targetFolderId,
        })

        // 刷新当前和目标文件夹的文件列表
        void mutate(isCloudFileCacheKey)

        toast.success(fileIds.length > 1 ? `已移动 ${fileIds.length} 个项目` : '移动成功')
        return true
      } catch (error) {
        handleApiError(error)
        return false
      } finally {
        setIsMoving(false)
      }
    },
    [mutate]
  )

  return {
    moveFiles,
    isMoving,
  }
}

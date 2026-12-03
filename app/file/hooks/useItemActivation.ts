import { useCallback } from 'react'
import useFileStore from '../store/useFileStore'
import useFileActionStore from '../store/useFileActionStore'
import type { CloudFile } from '../types'

/**
 * 点击文件 / 文件夹时的统一行为：
 * - 已有选中项时（多选模式），点击切换选中，方便在手机上连续勾选
 * - 否则文件夹进入，文件打开预览
 */
export function useItemActivation() {
  const navigateToFolder = useFileStore(state => state.navigateToFolder)
  const openPreview = useFileActionStore(state => state.openPreview)

  const toggleSelection = useCallback((fileId: number, event?: React.SyntheticEvent) => {
    event?.stopPropagation()
    const { selectedFiles, setSelectedFiles } = useFileStore.getState()
    setSelectedFiles(
      selectedFiles.includes(fileId)
        ? selectedFiles.filter(id => id !== fileId)
        : [...selectedFiles, fileId]
    )
  }, [])

  const activate = useCallback(
    (file: CloudFile) => {
      if (useFileStore.getState().selectedFiles.length > 0) {
        toggleSelection(file.id)
        return
      }
      if (file.is_folder) {
        navigateToFolder(file.id)
      } else {
        openPreview(file)
      }
    },
    [navigateToFolder, openPreview, toggleSelection]
  )

  return { activate, toggleSelection }
}

import { useEffect } from 'react'
import useFileStore from '../store/useFileStore'
import useFileActionStore from '../store/useFileActionStore'
import type { CloudFile } from '../types'

export const FILE_SEARCH_INPUT_ID = 'file-search-input'

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  )
}

/** 有对话框或菜单打开时不处理快捷键，交给它们自己 */
function hasOverlayOpen(): boolean {
  return Boolean(document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"]'))
}

/**
 * 文件管理快捷键：
 * - `/` 聚焦搜索框
 * - `Ctrl/⌘ + A` 全选当前列表
 * - `Esc` 取消选择
 * - `Delete` / `Backspace` 删除选中项（会弹出确认）
 * - `F2` 重命名唯一选中的项目
 */
export function useFileShortcuts(files: CloudFile[]) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || isTypingTarget(event.target) || hasOverlayOpen()) return

      const { selectedFiles, setSelectedFiles } = useFileStore.getState()
      const actions = useFileActionStore.getState()
      const selected = files.filter(f => selectedFiles.includes(f.id))

      if (event.key === '/' && !event.metaKey && !event.ctrlKey) {
        const input = document.getElementById(FILE_SEARCH_INPUT_ID)
        if (input) {
          event.preventDefault()
          input.focus()
        }
        return
      }

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
        if (files.length === 0) return
        event.preventDefault()
        setSelectedFiles(files.map(f => f.id))
        return
      }

      if (event.key === 'Escape' && selectedFiles.length > 0) {
        event.preventDefault()
        setSelectedFiles([])
        return
      }

      if ((event.key === 'Delete' || event.key === 'Backspace') && selected.length > 0) {
        event.preventDefault()
        actions.requestDelete(selected)
        return
      }

      if (event.key === 'F2' && selected.length === 1) {
        event.preventDefault()
        actions.openEdit(selected[0])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [files])
}

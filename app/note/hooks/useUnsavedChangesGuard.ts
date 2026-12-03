import { useEffect } from 'react'
import { useEditorStore } from '../store/editorStore'

/**
 * 同步编辑器未保存状态：
 * - 写入 editorStore，供底部导航在离开前弹出确认
 * - 刷新/关闭页面时触发浏览器原生离开提示
 */
export function useUnsavedChangesGuard(isDirty: boolean, saveDraft?: () => Promise<void>) {
  const setDirty = useEditorStore(state => state.setDirty)
  const setSaveDraft = useEditorStore(state => state.setSaveDraft)

  useEffect(() => {
    setDirty(isDirty)
  }, [isDirty, setDirty])

  useEffect(() => {
    setSaveDraft(saveDraft)
  }, [saveDraft, setSaveDraft])

  useEffect(
    () => () => {
      setDirty(false)
      setSaveDraft(undefined)
    },
    [setDirty, setSaveDraft]
  )

  useEffect(() => {
    if (!isDirty) return
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])
}

import { create } from 'zustand'
import type { CloudFile } from '../types'

/**
 * 文件对话框的目标对象。网格、列表、树形视图和多选栏都通过它打开
 * 同一套预览 / 编辑 / 删除确认 / 移动对话框。
 */
interface FileActionStore {
  previewTarget: CloudFile | null
  editTarget: CloudFile | null
  deleteTargets: CloudFile[] | null
  moveTargets: CloudFile[] | null

  openPreview: (file: CloudFile) => void
  openEdit: (file: CloudFile) => void
  requestDelete: (files: CloudFile[]) => void
  requestMove: (files: CloudFile[]) => void
  closePreview: () => void
  closeEdit: () => void
  closeDelete: () => void
  closeMove: () => void
}

const useFileActionStore = create<FileActionStore>(set => ({
  previewTarget: null,
  editTarget: null,
  deleteTargets: null,
  moveTargets: null,

  openPreview: file => set({ previewTarget: file.is_folder ? null : file }),
  // 每次打开都生成新引用，确保重复编辑同一文件时订阅者也能感知
  openEdit: file => set({ editTarget: { ...file } }),
  requestDelete: files => set({ deleteTargets: files.length > 0 ? files : null }),
  requestMove: files => set({ moveTargets: files.length > 0 ? files : null }),
  closePreview: () => set({ previewTarget: null }),
  closeEdit: () => set({ editTarget: null }),
  closeDelete: () => set({ deleteTargets: null }),
  closeMove: () => set({ moveTargets: null }),
}))

export default useFileActionStore

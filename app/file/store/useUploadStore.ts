import { create } from 'zustand'
import { mutate } from 'swr'
import { isCloudFileCacheKey } from '../services/cache'
import { getUploadValidationError, uploadWithProgress } from '../services/upload'

export type UploadStatus = 'pending' | 'uploading' | 'success' | 'error'

export interface UploadTask {
  id: string
  file: File
  parentId: number | null
  progress: number
  status: UploadStatus
  error?: string
  /** 本地校验失败的文件重试也不会成功，不提供重试 */
  retryable: boolean
}

/** 同时上传的文件数（后端限流 20 次/分钟，避免一次性打满） */
export const UPLOAD_CONCURRENCY = 3

type Uploader = typeof uploadWithProgress

interface UploadStore {
  tasks: UploadTask[]
  enqueue: (files: File[], parentId: number | null) => void
  retry: (id: string) => void
  retryFailed: () => void
  remove: (id: string) => void
  clearFinished: () => void
  /** 仅供测试替换上传实现 */
  uploader: Uploader
}

let taskSeq = 0
const nextTaskId = () => `upload-${Date.now()}-${++taskSeq}`

const useUploadStore = create<UploadStore>((set, get) => {
  const patchTask = (id: string, patch: Partial<UploadTask>) =>
    set(state => ({ tasks: state.tasks.map(t => (t.id === id ? { ...t, ...patch } : t)) }))

  const runTask = async (task: UploadTask) => {
    patchTask(task.id, { status: 'uploading', progress: 0, error: undefined })
    try {
      await get().uploader({
        file: task.file,
        parentId: task.parentId,
        onProgress: progress => patchTask(task.id, { progress }),
      })
      patchTask(task.id, { status: 'success', progress: 100 })
      void mutate(isCloudFileCacheKey)
    } catch (error) {
      patchTask(task.id, {
        status: 'error',
        error: error instanceof Error ? error.message : '上传失败',
      })
    } finally {
      pump()
    }
  }

  // 按并发上限依次启动排队中的任务
  const pump = () => {
    const { tasks } = get()
    let active = tasks.filter(t => t.status === 'uploading').length
    for (const task of tasks) {
      if (active >= UPLOAD_CONCURRENCY) break
      if (task.status !== 'pending') continue
      active += 1
      // 先同步标记，防止同一轮 pump 重复启动
      patchTask(task.id, { status: 'uploading' })
      void runTask(task)
    }
  }

  return {
    tasks: [],
    uploader: uploadWithProgress,

    enqueue: (files, parentId) => {
      if (files.length === 0) return
      const newTasks = files.map<UploadTask>(file => {
        const validationError = getUploadValidationError(file)
        return {
          id: nextTaskId(),
          file,
          parentId,
          progress: 0,
          status: validationError ? 'error' : 'pending',
          error: validationError ?? undefined,
          retryable: !validationError,
        }
      })
      set(state => ({ tasks: [...state.tasks, ...newTasks] }))
      pump()
    },

    retry: id => {
      const task = get().tasks.find(t => t.id === id)
      if (!task || task.status !== 'error' || !task.retryable) return
      patchTask(id, { status: 'pending', progress: 0, error: undefined })
      pump()
    },

    retryFailed: () => {
      set(state => ({
        tasks: state.tasks.map(t =>
          t.status === 'error' && t.retryable
            ? { ...t, status: 'pending', progress: 0, error: undefined }
            : t
        ),
      }))
      pump()
    },

    remove: id =>
      set(state => ({
        tasks: state.tasks.filter(t => t.id !== id || t.status === 'uploading'),
      })),

    clearFinished: () =>
      set(state => ({
        tasks: state.tasks.filter(t => t.status === 'pending' || t.status === 'uploading'),
      })),
  }
})

export default useUploadStore

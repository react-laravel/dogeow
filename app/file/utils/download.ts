import { toast } from 'sonner'
import { downloadCloudFile } from '../services/api'
import type { CloudFile } from '../types'

/** 下载文件并给出结果提示。 */
export function downloadWithToast(file: CloudFile): void {
  void downloadCloudFile(file)
    .then(() => toast.success('开始下载'))
    .catch(() => toast.error('下载失败'))
}

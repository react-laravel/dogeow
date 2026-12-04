import { toast } from 'sonner'
import { downloadCloudFile } from '../services/api'
import type { CloudFile } from '../types'

/** 下载文件并给出结果提示。 */
export function downloadWithToast(file: CloudFile): void {
  void downloadCloudFile(file)
    .then(() => toast.success('开始下载'))
    .catch(() => toast.error('下载失败'))
}

/** 依次下载多个文件（并行触发会被浏览器拦截），结束后统一提示一次。 */
export async function downloadFilesSequentially(files: CloudFile[]): Promise<void> {
  let failed = 0
  for (const file of files) {
    try {
      await downloadCloudFile(file)
    } catch {
      failed += 1
    }
  }
  if (failed === 0) {
    toast.success(files.length > 1 ? `已开始下载 ${files.length} 个文件` : '开始下载')
  } else if (failed === files.length) {
    toast.error('下载失败')
  } else {
    toast.error(`${files.length - failed} 个文件已下载，${failed} 个失败`)
  }
}

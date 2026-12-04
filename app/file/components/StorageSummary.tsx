'use client'

import useSWR from 'swr'
import { HardDrive } from 'lucide-react'
import { get } from '@/lib/api'
import { formatFileSize } from '../constants'
import type { FileStatistics } from '../types'

/** 存储用量概览：文件数、文件夹数、已用空间。文件变更后随缓存一起刷新。 */
export default function StorageSummary() {
  const { data } = useSWR<FileStatistics>('/cloud/statistics', get, {
    revalidateOnFocus: false,
  })

  if (!data) return null

  const detail = data.files_by_type
    .filter(item => item.count > 0)
    .map(item => `${item.file_type} ${item.count} 个，${formatFileSize(item.total_size)}`)
    .join('\n')

  return (
    <p
      className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs whitespace-nowrap"
      title={detail || undefined}
      aria-label={`共 ${data.file_count} 个文件，${data.folder_count} 个文件夹，已用 ${formatFileSize(data.total_size)}`}
    >
      <HardDrive className="h-3.5 w-3.5" aria-hidden />
      <span>
        {data.file_count} 个文件
        <span className="hidden sm:inline"> · {data.folder_count} 个文件夹</span> · 已用{' '}
        {formatFileSize(data.total_size)}
      </span>
    </p>
  )
}

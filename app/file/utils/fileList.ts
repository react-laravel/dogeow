import type { CloudFile, FolderNode } from '../types'

/** 文件夹排在前面，组内保持后端给出的排序。 */
export function sortFoldersFirst(files: CloudFile[]): CloudFile[] {
  return [...files.filter(f => f.is_folder), ...files.filter(f => !f.is_folder)]
}

export interface FolderOption {
  id: number
  name: string
  depth: number
  /** 被移动的文件夹自身及其子孙不能作为目标 */
  disabled: boolean
}

/** 把目录树拍平成带缩进层级的选项列表，供“移动到”对话框使用。 */
export function flattenFolderTree(
  nodes: FolderNode[],
  movingFolderIds: ReadonlySet<number>,
  depth = 0,
  parentDisabled = false
): FolderOption[] {
  return nodes.flatMap(node => {
    const disabled = parentDisabled || movingFolderIds.has(node.id)
    return [
      { id: node.id, name: node.name, depth, disabled },
      ...flattenFolderTree(node.children ?? [], movingFolderIds, depth + 1, disabled),
    ]
  })
}

/** 预览对话框里可以左右切换的文件（不含文件夹）。 */
export function getPreviewSiblings(files: CloudFile[], current: CloudFile | null) {
  const previewable = files.filter(f => !f.is_folder)
  const index = current ? previewable.findIndex(f => f.id === current.id) : -1
  return {
    prev: index > 0 ? previewable[index - 1] : null,
    next: index >= 0 && index < previewable.length - 1 ? previewable[index + 1] : null,
    position: index >= 0 ? `${index + 1} / ${previewable.length}` : '',
  }
}

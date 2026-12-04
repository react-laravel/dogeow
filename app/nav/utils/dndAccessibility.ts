import type { Announcements, ScreenReaderInstructions } from '@dnd-kit/core'

/**
 * 拖拽排序的中文读屏播报（dnd-kit 默认为英文）
 * @param getName 根据拖拽项 ID 返回可读名称
 */
export function createSortAnnouncements(
  getName: (id: string | number) => string | undefined
): Announcements {
  const label = (id: string | number) => `“${getName(id) ?? id}”`
  return {
    onDragStart: ({ active }) => `已拿起${label(active.id)}`,
    onDragOver: ({ active, over }) =>
      over
        ? `${label(active.id)}移动到${label(over.id)}的位置`
        : `${label(active.id)}不在可放置区域`,
    onDragEnd: ({ active, over }) =>
      over ? `${label(active.id)}已放到${label(over.id)}的位置` : `已放下${label(active.id)}`,
    onDragCancel: ({ active }) => `已取消拖动${label(active.id)}`,
  }
}

export const sortScreenReaderInstructions: ScreenReaderInstructions = {
  draggable: '按空格键或回车键拿起，使用方向键移动，再次按空格键或回车键放下，按 Esc 取消。',
}

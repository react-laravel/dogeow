'use client'

import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/helpers'
import type { NavItem } from '@/app/nav/types'
import { NavFavicon } from './NavFavicon'
import { createSortAnnouncements, sortScreenReaderInstructions } from '../utils/dndAccessibility'

interface SortableNavGridProps {
  items: NavItem[]
  onReorder: (orderedIds: number[]) => void
}

function SortableNavTile({ item }: { item: NavItem }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        'bg-card flex min-h-14 cursor-grab items-center gap-2.5 rounded-xl border border-dashed p-2.5 select-none [-webkit-touch-callout:none] active:cursor-grabbing',
        isDragging && 'relative z-10 touch-none shadow-lg',
        !item.is_visible && 'opacity-60'
      )}
      aria-label={`拖动排序：${item.name}`}
      {...attributes}
      {...listeners}
    >
      <GripVertical className="text-muted-foreground h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="bg-muted flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border">
        <NavFavicon src={item.icon} url={item.url} name={item.name} className="h-6 w-6" />
      </div>
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
    </li>
  )
}

/**
 * 排序模式下的导航网格：整张卡片都是拖动区域（鼠标直接拖动，触屏长按拖动；不会误触打开站点）
 */
export function SortableNavGrid({ items, onReorder }: SortableNavGridProps) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    // 触屏长按后拖动，保留正常滑动滚动
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const ids = items.map(item => item.id)
    const from = ids.indexOf(Number(active.id))
    const to = ids.indexOf(Number(over.id))
    if (from < 0 || to < 0) return
    onReorder(arrayMove(ids, from, to))
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: createSortAnnouncements(
          id => items.find(item => item.id === Number(id))?.name
        ),
        screenReaderInstructions: sortScreenReaderInstructions,
      }}
    >
      <SortableContext items={items.map(item => item.id)} strategy={rectSortingStrategy}>
        <ul
          className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-label="拖动调整站点顺序"
        >
          {items.map(item => (
            <SortableNavTile key={item.id} item={item} />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

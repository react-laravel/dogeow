'use client'

import { useState, useEffect, useRef } from 'react'
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { Loader2, Plus } from 'lucide-react'
import { useNavStore } from '@/app/nav/stores/navStore'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { PageContainer, PageHeader } from '@/components/layout'
import { NavCategory } from '@/app/nav/types'
import { useRouter } from 'next/navigation'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import { SortableCategoryRow } from './components/SortableCategoryRow'
import { createSortAnnouncements, sortScreenReaderInstructions } from '../utils/dndAccessibility'

export default function CategoryManager() {
  const router = useRouter()
  const { allCategories, fetchAllCategories, createCategory, updateCategory, deleteCategory } =
    useNavStore()
  const reorderCategories = useNavStore(state => state.reorderCategories)

  const [initialLoading, setInitialLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<NavCategory | null>(null)
  const newInputRef = useRef<HTMLInputElement>(null)

  const sensors = useSensors(
    // 拖动手柄已禁用触摸滚动，移动端无需长按即可拖动
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // 加载全部分类（含隐藏分类与站点数量）
  useEffect(() => {
    fetchAllCategories()
      .catch(() => toast.error('加载分类失败'))
      .finally(() => setInitialLoading(false))
  }, [fetchAllCategories])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = newName.trim()
    if (!name) {
      newInputRef.current?.focus()
      return
    }
    setCreating(true)
    try {
      await createCategory({ name, is_visible: true, sort_order: allCategories.length })
      setNewName('')
      toast.success(`已添加分类“${name}”`)
      newInputRef.current?.focus()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发生错误，请重试')
    } finally {
      setCreating(false)
    }
  }

  const handleRename = async (category: NavCategory, name: string) => {
    setBusy(true)
    try {
      await updateCategory(category.id, { name })
      toast.success('分类已重命名')
      return true
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发生错误，请重试')
      return false
    } finally {
      setBusy(false)
    }
  }

  const handleToggleVisible = async (category: NavCategory, visible: boolean) => {
    setBusy(true)
    try {
      await updateCategory(category.id, { name: category.name, is_visible: visible })
      toast.success(visible ? '分类已显示' : '分类已隐藏')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发生错误，请重试')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return
    setBusy(true)
    try {
      await deleteCategory(categoryToDelete.id)
      toast.success('分类删除成功')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : '发生错误，请重试')
    } finally {
      setBusy(false)
      setCategoryToDelete(null)
    }
  }

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const ids = allCategories.map(c => c.id)
    const from = ids.indexOf(Number(active.id))
    const to = ids.indexOf(Number(over.id))
    if (from < 0 || to < 0) return
    try {
      await reorderCategories(arrayMove(ids, from, to))
    } catch {
      toast.error('保存排序失败，已恢复原顺序')
    }
  }

  return (
    <PageContainer>
      <PageHeader
        title="导航分类管理"
        description="拖动左侧手柄调整顺序，点击名称重命名。"
        showBackButton
        onBackClick={() => router.push('/nav')}
      />

      <div className="mx-auto max-w-2xl space-y-3 py-2">
        <form onSubmit={handleCreate} className="flex gap-2">
          <Input
            ref={newInputRef}
            value={newName}
            onChange={e => setNewName(e.target.value)}
            placeholder="新分类名称，回车添加"
            maxLength={50}
            className="h-10"
            aria-label="新分类名称"
            enterKeyHint="done"
          />
          <Button type="submit" className="h-10 shrink-0 gap-1.5" disabled={creating}>
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            添加
          </Button>
        </form>

        <Card className="overflow-hidden py-0">
          {initialLoading && allCategories.length === 0 ? (
            <div className="space-y-px" role="status" aria-label="加载中">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 border-b p-3 last:border-b-0">
                  <Skeleton className="h-4 w-4" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-1/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : allCategories.length === 0 ? (
            <div className="text-muted-foreground py-10 text-center text-sm">
              暂无分类，在上方输入名称添加第一个分类
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={event => void handleDragEnd(event)}
              accessibility={{
                announcements: createSortAnnouncements(
                  id => allCategories.find(c => c.id === Number(id))?.name
                ),
                screenReaderInstructions: sortScreenReaderInstructions,
              }}
            >
              <SortableContext
                items={allCategories.map(c => c.id)}
                strategy={verticalListSortingStrategy}
              >
                <ul aria-label="导航分类列表">
                  {allCategories.map(category => (
                    <SortableCategoryRow
                      key={category.id}
                      category={category}
                      busy={busy}
                      onRename={handleRename}
                      onToggleVisible={(c, v) => void handleToggleVisible(c, v)}
                      onDelete={setCategoryToDelete}
                    />
                  ))}
                </ul>
              </SortableContext>
            </DndContext>
          )}
        </Card>

        <DeleteConfirmationDialog
          open={categoryToDelete !== null}
          onOpenChange={open => {
            if (!open) setCategoryToDelete(null)
          }}
          onConfirm={handleDeleteCategory}
          itemName={categoryToDelete?.name ?? ''}
        />
      </div>
    </PageContainer>
  )
}

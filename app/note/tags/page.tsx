'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, Pencil, Plus, Tag as TagIcon, Trash2, X } from 'lucide-react'
import { NoteSectionHeader } from '../components/NoteSectionHeader'
import { NoteSearchField } from '../components/NoteSearchField'
import useSWR, { mutate } from 'swr'
import Link from 'next/link'
import { get, del, put } from '@/lib/api'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import { PageContainer } from '@/components/layout'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import AddTagDialog from './components/AddTagDialog'

// 标签类型定义
type Tag = {
  id: number
  name: string
  color?: string
  created_at: string
  updated_at: string
}

export default function NoteTags() {
  const [loading, setLoading] = useState(false)
  const [tagToDelete, setTagToDelete] = useState<number | null>(null)
  const [alertOpen, setAlertOpen] = useState(false)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [editingTag, setEditingTag] = useState<Tag | null>(null)
  const [editingName, setEditingName] = useState('')
  const [editingColor, setEditingColor] = useState('#3b82f6')

  // 加载标签数据
  const { data: tags, error } = useSWR<Tag[]>('/notes/tags', get)

  // 打开删除确认弹窗
  const openDeleteDialog = (id: number) => {
    setTagToDelete(id)
    setAlertOpen(true)
  }

  // 删除标签
  const deleteTag = async () => {
    if (!tagToDelete) return

    setLoading(true)
    try {
      await del(`/notes/tags/${tagToDelete}`)
      mutate('/notes/tags')
      toast.success('标签删除成功')
    } catch {
      // API的统一错误处理已经显示了错误提示，这里不需要重复显示
    } finally {
      setLoading(false)
      setAlertOpen(false)
      setTagToDelete(null)
    }
  }

  const startEditing = (tag: Tag) => {
    setEditingTag(tag)
    setEditingName(tag.name)
    setEditingColor(/^#[0-9a-f]{6}$/i.test(tag.color ?? '') ? (tag.color as string) : '#3b82f6')
  }

  const cancelEditing = () => {
    setEditingTag(null)
    setEditingName('')
  }

  // 保存标签名称和颜色；已关联的笔记会自动显示新名称
  const saveEditing = async () => {
    const name = editingName.trim()
    if (!editingTag || !name) {
      toast.error('请输入标签名称')
      return
    }

    setLoading(true)
    try {
      await put(`/notes/tags/${editingTag.id}`, { name, color: editingColor })
      mutate('/notes/tags')
      mutate('/notes')
      toast.success('标签已更新')
      cancelEditing()
    } catch {
      // API的统一错误处理已经显示了错误提示，这里不需要重复显示
    } finally {
      setLoading(false)
    }
  }

  const filteredTags =
    tags?.filter(tag => tag.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())) ??
    []
  return (
    <PageContainer className="min-w-0">
      <NoteSectionHeader
        className="sticky top-0 z-20 -mx-[var(--page-gutter)] bg-background/70 px-[var(--page-gutter)] pb-1 backdrop-blur-xl"
        title="标签列表"
        description={`共 ${tags?.length ?? 0} 个标签`}
        action={
          <Button className="h-11 rounded-xl shadow-none" onClick={() => setAddDialogOpen(true)}>
            <Plus className="size-4" />
            添加标签
          </Button>
        }
      >
        <NoteSearchField value={query} onChange={setQuery} label="搜索标签" />
      </NoteSectionHeader>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          加载标签失败
        </p>
      )}
      {!tags && !error && (
        <p role="status" className="py-12 text-center text-sm text-muted-foreground">
          加载中...
        </p>
      )}
      {tags?.length === 0 && (
        <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
          <TagIcon className="size-10" />
          <p className="font-medium">暂无标签</p>
          <p className="text-sm">请添加您的第一个笔记标签</p>
        </div>
      )}
      {Boolean(tags?.length) && !filteredTags.length && (
        <p className="py-12 text-center text-sm text-muted-foreground">没有找到相关标签</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredTags.map(tag =>
          editingTag?.id === tag.id ? (
            <div
              key={tag.id}
              className="min-w-0 space-y-3 rounded-2xl border border-border/70 bg-card p-3"
            >
              <div className="flex min-w-0 items-center gap-2">
                <label className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted">
                  <span className="sr-only">标签颜色</span>
                  <input
                    type="color"
                    aria-label="标签颜色"
                    value={editingColor}
                    onChange={event => setEditingColor(event.target.value)}
                    className="size-6 cursor-pointer rounded-full border-0 bg-transparent p-0"
                  />
                </label>
                <Input
                  aria-label="标签名称"
                  value={editingName}
                  maxLength={50}
                  onChange={event => setEditingName(event.target.value)}
                  onKeyDown={event => {
                    if (event.nativeEvent.isComposing) return
                    if (event.key === 'Enter') void saveEditing()
                    else if (event.key === 'Escape') cancelEditing()
                  }}
                  className="h-11 min-w-0 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="ghost"
                  className="h-10 rounded-xl"
                  onClick={cancelEditing}
                  disabled={loading}
                >
                  <X className="size-4" />
                  取消
                </Button>
                <Button
                  className="h-10 rounded-xl shadow-none"
                  onClick={() => void saveEditing()}
                  disabled={loading || !editingName.trim()}
                >
                  <Check className="size-4" />
                  保存
                </Button>
              </div>
            </div>
          ) : (
            <div
              key={tag.id}
              className="flex min-w-0 items-center gap-2 rounded-2xl border border-border/70 bg-card p-3"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                <span
                  className="size-3 rounded-full"
                  style={{ backgroundColor: tag.color || 'var(--primary)' }}
                />
              </span>
              <Link
                href={`/note?tag=${tag.id}`}
                className="min-w-0 flex-1 break-words px-1 text-sm font-medium hover:text-primary"
                aria-label={`查看标签 ${tag.name} 的笔记`}
              >
                {tag.name}
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="size-10 shrink-0 rounded-xl"
                onClick={() => startEditing(tag)}
                disabled={loading}
                aria-label={`编辑标签 ${tag.name}`}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-10 shrink-0 rounded-xl text-muted-foreground hover:text-destructive"
                onClick={() => openDeleteDialog(tag.id)}
                disabled={loading}
                aria-label={`删除标签 ${tag.name}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          )
        )}
      </div>

      {/* 自定义删除确认弹窗 */}
      <DeleteConfirmationDialog
        open={alertOpen}
        onOpenChange={setAlertOpen}
        onConfirm={deleteTag}
        itemName={tagToDelete ? (tags?.find(t => t.id === tagToDelete)?.name ?? '') : ''}
      />

      <AddTagDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} />
    </PageContainer>
  )
}

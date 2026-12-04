'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { NavItem } from '../types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Copy, MoreHorizontal, Pencil, Trash } from 'lucide-react'
import { DeleteConfirmationDialog } from '@/components/ui/DeleteConfirmationDialog'
import { toast } from 'sonner'

interface NavCardActionsProps {
  item: NavItem
  // Assuming deleteItem from useNavStore returns a Promise and takes an id
  deleteItem: (id: number) => Promise<void>
}

export default function NavCardActions({ item, deleteItem }: NavCardActionsProps) {
  const router = useRouter()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [, setLoading] = useState(false)

  const handleEdit = () => {
    router.push(`/nav/edit/${item.id}`)
  }

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(item.url)
      toast.success('链接已复制')
    } catch {
      toast.error('复制失败，请长按链接手动复制')
    }
  }

  const handleDelete = async () => {
    setLoading(true)
    try {
      await deleteItem(item.id)
      toast.success('导航项删除成功')
      setConfirmOpen(false)
    } catch (error) {
      toast.error('删除失败，请稍后再试')
      console.error('Failed to delete nav item:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 sm:h-8 sm:w-8"
            aria-label={`${item.name} 的更多操作`}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => void handleCopyLink()}>
            <Copy className="mr-2 h-4 w-4" />
            复制链接
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <Pencil className="mr-2 h-4 w-4" />
            编辑
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setConfirmOpen(true)} className="text-destructive">
            <Trash className="mr-2 h-4 w-4" />
            删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteConfirmationDialog
        open={confirmOpen}
        onOpenChange={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        itemName={item.name}
      />
    </>
  )
}

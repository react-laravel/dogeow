'use client'

import { memo } from 'react'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState as UIEmptyState } from '@/components/ui/empty-state'

const NoteEmptyState = memo(() => (
  <div className="flex flex-col items-center pb-12">
    <UIEmptyState
      icon="📝"
      title="暂无笔记"
      description="记录想法、清单和灵感，写下你的第一篇笔记吧"
      className="pb-4"
    />
    <Button asChild className="h-11 rounded-xl shadow-none">
      <Link href="/note/new">
        <Plus className="size-4" />
        写第一篇笔记
      </Link>
    </Button>
  </div>
))

NoteEmptyState.displayName = 'NoteEmptyState'

export default NoteEmptyState

'use client'

import * as React from 'react'
import {
  TabsList,
  TabsTrigger,
  type TabsListProps,
  type TabsTriggerProps,
} from '@/components/ui/tabs'
import { cn } from '@/lib/helpers'

export function PillTabsList({ className, ...props }: TabsListProps) {
  return <TabsList className={cn('bg-muted h-12 gap-1 rounded-full p-1', className)} {...props} />
}

export function PillTabsTrigger({ className, ...props }: TabsTriggerProps) {
  return <TabsTrigger className={cn('gap-2 rounded-full px-5 text-base', className)} {...props} />
}

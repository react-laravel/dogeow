'use client'

import { Suspense } from 'react'
import ProtectedRoute from '@/components/ProtectedRoute'
import FileExplorer from './components/FileExplorer'
import FileHeader from './components/FileHeader'
import { PageContainer } from '@/components/layout'

export default function FilePage() {
  return (
    <ProtectedRoute>
      <PageContainer>
        <FileHeader />

        <div className="mt-4">
          {/* FileExplorer 读取 ?folder= 参数，需要 Suspense 边界 */}
          <Suspense fallback={null}>
            <FileExplorer />
          </Suspense>
        </div>
      </PageContainer>
    </ProtectedRoute>
  )
}

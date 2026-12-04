import type { FileView } from '../types'

/** 首次加载时的骨架屏，形状与当前视图一致，减少加载完成时的跳动。 */
export default function FileListSkeleton({ view }: { view: FileView }) {
  const items = Array.from({ length: view === 'grid' ? 8 : 6 })

  return (
    <div role="status" aria-label="正在加载文件" className="mt-3">
      <span className="sr-only">正在加载文件…</span>
      {view === 'grid' ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((_, i) => (
            <div
              key={i}
              className="bg-card flex animate-pulse flex-col items-center rounded-lg border px-3 pt-8 pb-3"
            >
              <div className="bg-muted h-16 w-16 rounded-md" />
              <div className="bg-muted mt-3 h-3 w-3/4 rounded" />
              <div className="bg-muted mt-2 h-2.5 w-1/2 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((_, i) => (
            <div key={i} className="flex animate-pulse items-center gap-3 rounded-md px-2 py-3">
              <div className="bg-muted h-4 w-4 rounded-sm" />
              <div className="bg-muted h-6 w-6 rounded" />
              <div className="bg-muted h-3 flex-1 rounded" />
              <div className="bg-muted hidden h-3 w-24 rounded sm:block" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

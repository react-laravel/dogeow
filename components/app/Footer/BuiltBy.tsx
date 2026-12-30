import * as React from 'react'
import Link from 'next/link'

import Heart from './Heart'

const BuiltBy = () => {
  const version = process.env.NEXT_PUBLIC_APP_DISPLAY_VERSION

  return (
    <div className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs sm:text-sm">
      <span>Built by</span>
      <Link href="/about" className="text-foreground hover:text-primary transition-colors">
        小李世界
      </Link>
      <span>with</span>
      <Heart />
      {version && (
        <span className="ml-1 whitespace-nowrap tabular-nums" data-build-version={version}>
          {version}
        </span>
      )}
    </div>
  )
}

export default BuiltBy

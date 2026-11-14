import React, { memo } from 'react'
import Image from 'next/image'
import Logo from '@/public/80.png'

interface LogoButtonProps {
  onClick: () => void
  className?: string
}

export const LogoButton = memo(({ onClick, className = 'size-10 sm:size-11' }: LogoButtonProps) => {
  return (
    <button
      type="button"
      className={`group/logo flex shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 ease-bounce hover:scale-110 hover:-rotate-6 active:scale-95 motion-reduce:transition-none motion-reduce:hover:transform-none ${className}`}
      onClick={onClick}
      aria-label="返回首页"
    >
      <Image
        src={Logo}
        alt="DogeOW"
        width={40}
        height={40}
        loading="eager"
        fetchPriority="high"
        className="h-[88%] w-[88%] object-contain"
      />
    </button>
  )
})

LogoButton.displayName = 'LogoButton'

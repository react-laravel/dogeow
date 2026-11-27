import React, { memo } from 'react'
import Image from 'next/image'
import Logo from '@/public/80.png'
import { SantaHat } from '@/components/festival/FestivalOrnament'
import { useFestivalSkin } from '@/hooks/useFestivalSkin'

interface LogoButtonProps {
  onClick: () => void
  className?: string
}

export const LogoButton = memo(({ onClick, className = 'size-10 sm:size-11' }: LogoButtonProps) => {
  const { skin } = useFestivalSkin()

  return (
    <button
      type="button"
      className={`hover:bg-accent/70 relative flex shrink-0 items-center justify-center rounded-xl transition-colors ${className}`}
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
      {skin.id === 'christmas' && (
        <SantaHat className="pointer-events-none absolute -top-2.5 -right-2 h-[22px] w-[26px] rotate-[18deg]" />
      )}
    </button>
  )
})

LogoButton.displayName = 'LogoButton'

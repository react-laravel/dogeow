'use client'

import React, { useMemo, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/helpers'
import type { MusicTrack } from '@/stores/musicStore'
import { getTrackTitle, groupTracksByArtist } from './artists'
import { TrackListItem } from './TrackListItem'

interface ArtistCoverProps {
  name: string
  cover: string | null
  className?: string
}

/** 歌手封面：没有图片或图片加载失败时显示首字 */
function ArtistCover({ name, cover, className }: ArtistCoverProps) {
  const [failedCover, setFailedCover] = useState<string | null>(null)
  const showImage = cover !== null && failedCover !== cover

  return (
    <div
      className={cn(
        'relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-white/25 to-white/5',
        className
      )}
    >
      {showImage ? (
        <Image
          src={cover}
          alt=""
          fill
          sizes="(min-width: 1024px) 160px, 30vw"
          onError={() => setFailedCover(cover)}
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center text-3xl font-semibold text-white/80"
        >
          {Array.from(name)[0]}
        </span>
      )}
    </div>
  )
}

interface ArtistsPanelProps {
  availableTracks: MusicTrack[]
  selectedArtist: string | null
  onSelectArtist: (artist: string | null) => void
  currentTrack: string
  isPlaying: boolean
  duration: number
  currentTime: number
  showRemainingTime: boolean
  setShowRemainingTime: React.Dispatch<React.SetStateAction<boolean>>
  formatTime: (time: number) => string
  onTrackPlay?: (trackPath: string) => void
  isLandscape: boolean
}

export function ArtistsPanel({
  availableTracks,
  selectedArtist,
  onSelectArtist,
  isLandscape,
  ...trackProps
}: ArtistsPanelProps) {
  const artists = useMemo(() => groupTracksByArtist(availableTracks), [availableTracks])
  const artist = artists.find(item => item.name === selectedArtist)
  const scrollClassName = cn(
    'overflow-y-auto px-2 sm:px-6',
    isLandscape ? 'max-h-full py-2 sm:px-4' : 'max-h-[52vh] py-6'
  )

  if (artist) {
    return (
      <div className={scrollClassName}>
        <div className="mb-4 flex items-center gap-3 px-1">
          <button
            type="button"
            onClick={() => onSelectArtist(null)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
            aria-label="返回歌手列表"
            title="返回歌手列表"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <ArtistCover name={artist.name} cover={artist.cover} className="h-14 w-14 rounded-xl" />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-white">{artist.name}</h3>
            <p className="text-xs text-white/55">{artist.tracks.length} 首</p>
          </div>
        </div>
        <div className="space-y-1.5">
          {artist.tracks.map(track => (
            <TrackListItem
              key={track.path}
              track={track}
              label={getTrackTitle(track)}
              isCurrentTrack={track.path === trackProps.currentTrack}
              {...trackProps}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={scrollClassName}>
      <ul
        className={cn(
          'grid gap-3 sm:gap-4',
          isLandscape ? 'grid-cols-5 lg:grid-cols-6' : 'grid-cols-3 sm:grid-cols-4 lg:grid-cols-5'
        )}
      >
        {artists.map(item => {
          const hasCurrentTrack = item.tracks.some(track => track.path === trackProps.currentTrack)
          return (
            <li key={item.name}>
              <button
                type="button"
                onClick={() => onSelectArtist(item.name)}
                aria-label={`${item.name}，${item.tracks.length} 首`}
                className="group w-full rounded-2xl p-1 text-left transition-colors hover:bg-white/8 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:outline-none"
              >
                <ArtistCover
                  name={item.name}
                  cover={item.cover}
                  className={cn(
                    'w-full transition-transform group-hover:scale-[1.03]',
                    hasCurrentTrack && 'ring-2 ring-white/70'
                  )}
                />
                <div className="mt-2 truncate text-[13px] font-medium text-white">{item.name}</div>
                <div className="text-[11px] text-white/50">{item.tracks.length} 首</div>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

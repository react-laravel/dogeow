'use client'

import React from 'react'
import { TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/helpers'
import type { FullscreenPanel, MusicTrack } from '@/stores/musicStore'
import type { LyricLine } from './lyrics'
import type { LyricsState } from './useTrackLyrics'
import { LyricsDisplayPanel } from './LyricsDisplayPanel'
import { TrackListItem } from './TrackListItem'
import { ArtistsPanel } from './ArtistsPanel'

interface FullscreenVisualizerContentProps {
  canShowPlaylist: boolean
  availableTracks: MusicTrack[]
  currentTrack: string
  isPlaying: boolean
  duration: number
  currentTime: number
  showRemainingTime: boolean
  setShowRemainingTime: React.Dispatch<React.SetStateAction<boolean>>
  formatTime: (time: number) => string
  onTrackPlay?: (trackPath: string) => void
  selectedArtist: string | null
  onSelectArtist: (artist: string | null) => void
  lyrics: LyricLine[]
  activeLyricIndex: number
  lyricsStatus: LyricsState
  resolvedPanel: FullscreenPanel
  isLandscape: boolean
}

export function FullscreenVisualizerContent({
  canShowPlaylist,
  availableTracks,
  currentTrack,
  isPlaying,
  duration,
  currentTime,
  showRemainingTime,
  setShowRemainingTime,
  formatTime,
  onTrackPlay,
  selectedArtist,
  onSelectArtist,
  lyrics,
  activeLyricIndex,
  lyricsStatus,
  resolvedPanel,
  isLandscape,
}: FullscreenVisualizerContentProps) {
  const trackProps = {
    currentTrack,
    isPlaying,
    duration,
    currentTime,
    showRemainingTime,
    setShowRemainingTime,
    formatTime,
    onTrackPlay,
  }

  return (
    <>
      {canShowPlaylist && (
        <TabsContent value="artists" className="m-0 w-full max-w-3xl">
          <ArtistsPanel
            availableTracks={availableTracks}
            selectedArtist={selectedArtist}
            onSelectArtist={onSelectArtist}
            isLandscape={isLandscape}
            {...trackProps}
          />
        </TabsContent>
      )}

      {canShowPlaylist && (
        <TabsContent value="playlist" className="m-0 w-full max-w-3xl">
          <div
            className={cn(
              'overflow-y-auto px-2 sm:px-6',
              isLandscape ? 'max-h-full py-2 sm:px-4' : 'max-h-[52vh] py-6'
            )}
          >
            <div className="space-y-1.5">
              {availableTracks.map(track => (
                <TrackListItem
                  key={track.path}
                  track={track}
                  isCurrentTrack={track.path === currentTrack}
                  {...trackProps}
                />
              ))}
            </div>
          </div>
        </TabsContent>
      )}

      <TabsContent value="lyrics" className="m-0 min-h-0 h-full w-full max-w-4xl self-stretch">
        <div className="pointer-events-none h-full min-h-0">
          <LyricsDisplayPanel
            lyrics={lyrics}
            activeLyricIndex={activeLyricIndex}
            status={lyricsStatus}
            currentTime={currentTime}
            className={cn(
              'w-full border-0 bg-transparent p-0 shadow-none',
              isLandscape ? 'h-full' : 'h-[min(52vh,480px)]'
            )}
            bodyClassName={cn('px-2 sm:px-6', isLandscape ? 'py-0' : 'py-2')}
            lineClassName={cn(
              'text-white/40',
              isLandscape ? 'text-sm leading-7' : 'text-lg leading-9'
            )}
            activeLineClassName={cn(
              'font-semibold text-white',
              isLandscape ? 'text-lg' : 'text-2xl'
            )}
            emptyClassName="text-white/65"
            syncKey={`${resolvedPanel}-${currentTrack}-${activeLyricIndex}-${isLandscape}`}
          />
        </div>
      </TabsContent>
    </>
  )
}

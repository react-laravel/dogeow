import type { MusicTrack } from '@/stores/musicStore'

export const UNKNOWN_ARTIST = '未知歌手'

export interface ArtistGroup {
  name: string
  /** 该歌手第一首有封面的歌曲的封面 */
  cover: string | null
  tracks: MusicTrack[]
}

/** 按歌手分组，保持歌曲原有顺序；没有歌手的歌曲归到最后的「未知歌手」 */
export function groupTracksByArtist(tracks: MusicTrack[]): ArtistGroup[] {
  const groups = new Map<string, ArtistGroup>()

  for (const track of tracks) {
    const name = track.artist?.trim() || UNKNOWN_ARTIST
    const group = groups.get(name) ?? { name, cover: null, tracks: [] }
    group.tracks.push(track)
    group.cover ??= track.cover ?? null
    groups.set(name, group)
  }

  const unknown = groups.get(UNKNOWN_ARTIST)
  groups.delete(UNKNOWN_ARTIST)
  const result = [...groups.values()]
  return unknown ? [...result, unknown] : result
}

/** 歌曲在列表里展示的名字：有歌手时只显示歌名 */
export function getTrackTitle(track: MusicTrack) {
  return track.title?.trim() || track.name
}

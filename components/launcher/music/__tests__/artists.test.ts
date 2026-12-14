import { describe, expect, it } from 'vitest'
import type { MusicTrack } from '@/stores/musicStore'
import { getTrackTitle, groupTracksByArtist, UNKNOWN_ARTIST } from '../artists'

const track = (overrides: Partial<MusicTrack>): MusicTrack => ({
  path: `/music/${overrides.name}.mp3`,
  name: 'song',
  duration: 0,
  ...overrides,
})

describe('groupTracksByArtist', () => {
  it('groups by artist in order and uses the first available cover', () => {
    const groups = groupTracksByArtist([
      track({ name: 'a', artist: '等什么君', cover: null }),
      track({ name: 'b', artist: '周杰伦', cover: 'https://cdn/b.jpg' }),
      track({ name: 'c', artist: '等什么君', cover: 'https://cdn/c.jpg' }),
    ])

    expect(groups.map(group => group.name)).toEqual(['等什么君', '周杰伦'])
    expect(groups[0].tracks.map(item => item.name)).toEqual(['a', 'c'])
    expect(groups[0].cover).toBe('https://cdn/c.jpg')
    expect(groups[1].cover).toBe('https://cdn/b.jpg')
  })

  it('puts tracks without an artist into a trailing unknown group', () => {
    const groups = groupTracksByArtist([
      track({ name: 'x' }),
      track({ name: 'y', artist: '  ' }),
      track({ name: 'z', artist: '董真' }),
    ])

    expect(groups.map(group => group.name)).toEqual(['董真', UNKNOWN_ARTIST])
    expect(groups[1].tracks).toHaveLength(2)
    expect(groups[1].cover).toBeNull()
  })

  it('returns an empty list for no tracks', () => {
    expect(groupTracksByArtist([])).toEqual([])
  })
})

describe('getTrackTitle', () => {
  it('prefers the parsed title and falls back to the file name', () => {
    expect(getTrackTitle(track({ name: '晴天 - 周杰伦', title: '晴天' }))).toBe('晴天')
    expect(getTrackTitle(track({ name: '纯音乐', title: '' }))).toBe('纯音乐')
  })
})

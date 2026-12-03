import { describe, expect, it } from 'vitest'
import { flattenFolderTree, getPreviewSiblings, sortFoldersFirst } from '../fileList'
import type { CloudFile } from '../../types'

const make = (id: number, is_folder: boolean): CloudFile => ({
  id,
  name: `item-${id}`,
  original_name: null,
  path: '',
  mime_type: null,
  extension: null,
  size: 0,
  parent_id: null,
  user_id: 1,
  is_folder,
  description: null,
  created_at: '',
  updated_at: '',
  type: is_folder ? 'folder' : 'other',
})

describe('sortFoldersFirst', () => {
  it('puts folders first and keeps the server order within each group', () => {
    const files = [make(1, false), make(2, true), make(3, false), make(4, true)]
    expect(sortFoldersFirst(files).map(f => f.id)).toEqual([2, 4, 1, 3])
  })
})

describe('flattenFolderTree', () => {
  it('flattens with depth and disables moved folders and their descendants', () => {
    const tree = [
      { id: 1, name: 'A', children: [{ id: 2, name: 'A1', children: [] }] },
      { id: 3, name: 'B', children: [] },
    ]
    expect(flattenFolderTree(tree, new Set([1]))).toEqual([
      { id: 1, name: 'A', depth: 0, disabled: true },
      { id: 2, name: 'A1', depth: 1, disabled: true },
      { id: 3, name: 'B', depth: 0, disabled: false },
    ])
  })
})

describe('getPreviewSiblings', () => {
  it('skips folders and returns neighbours of the current file', () => {
    const files = [make(1, true), make(2, false), make(3, false), make(4, false)]
    const result = getPreviewSiblings(files, files[2])
    expect(result.prev?.id).toBe(2)
    expect(result.next?.id).toBe(4)
    expect(result.position).toBe('2 / 3')
  })

  it('has no neighbours at the ends', () => {
    const files = [make(2, false), make(3, false)]
    expect(getPreviewSiblings(files, files[0]).prev).toBeNull()
    expect(getPreviewSiblings(files, files[1]).next).toBeNull()
  })
})

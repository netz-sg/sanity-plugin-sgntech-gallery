import {describe, expect, it} from 'vitest'

import {
  clampColumns,
  DEFAULT_COLUMNS,
  imageAlt,
  imageCaption,
  imageUrl,
  normalizeGallery,
  usableImages,
} from './normalize'
import type {GalleryImage} from './types'

const image = (overrides: Partial<GalleryImage> = {}): GalleryImage => ({
  _key: 'a',
  asset: {_id: 'image-abc-800x600-jpg', url: 'https://cdn.sanity.io/images/p/d/abc-800x600.jpg'},
  ...overrides,
})

describe('clampColumns', () => {
  it('keeps values inside the supported range', () => {
    expect(clampColumns(4)).toBe(4)
    expect(clampColumns(0)).toBe(1)
    expect(clampColumns(99)).toBe(6)
  })

  it('rounds and falls back for unusable input', () => {
    expect(clampColumns(2.6)).toBe(3)
    expect(clampColumns(undefined)).toBe(DEFAULT_COLUMNS)
    expect(clampColumns('three')).toBe(DEFAULT_COLUMNS)
    expect(clampColumns(Number.NaN, 2)).toBe(2)
  })
})

describe('usableImages', () => {
  it('drops entries without an asset', () => {
    const images = [image(), {_key: 'b'} as GalleryImage, image({_key: 'c'})]
    expect(usableImages(images).map((i) => i._key)).toEqual(['a', 'c'])
  })

  it('survives a missing array', () => {
    expect(usableImages(undefined)).toEqual([])
  })
})

describe('imageUrl', () => {
  it('prefers a custom resolver', () => {
    expect(imageUrl(image(), () => 'https://example.com/custom.jpg')).toBe(
      'https://example.com/custom.jpg',
    )
  })

  it('falls back to the dereferenced asset url', () => {
    expect(imageUrl(image())).toBe('https://cdn.sanity.io/images/p/d/abc-800x600.jpg')
  })

  it('falls back again when the resolver returns nothing', () => {
    expect(imageUrl(image(), () => undefined)).toBe(
      'https://cdn.sanity.io/images/p/d/abc-800x600.jpg',
    )
  })
})

describe('imageAlt', () => {
  it('prefers the alt text entered on the block', () => {
    expect(imageAlt(image({alt: '  Crowd at the barrier '}))).toBe('Crowd at the barrier')
  })

  it('falls back to the alt text stored on the library asset', () => {
    expect(imageAlt(image({asset: {altText: 'From the Media Library'}}))).toBe(
      'From the Media Library',
    )
  })

  it('returns an empty string for decorative images', () => {
    expect(imageAlt(image())).toBe('')
  })
})

describe('imageCaption', () => {
  it('uses the caption when there is one', () => {
    expect(imageCaption(image({caption: 'Berlin, 2026', alt: 'Crowd'}))).toBe('Berlin, 2026')
  })

  it('falls back to the alt text so the caption row is never blank', () => {
    expect(imageCaption(image({alt: 'Crowd'}))).toBe('Crowd')
  })

  it('is empty when neither is set', () => {
    expect(imageCaption(image())).toBe('')
  })
})

describe('normalizeGallery', () => {
  it('fills in defaults', () => {
    expect(normalizeGallery({images: [image()]})).toEqual({
      images: [image()],
      layout: 'grid',
      columns: DEFAULT_COLUMNS,
      caption: '',
    })
  })

  it('keeps a stored carousel layout', () => {
    expect(normalizeGallery({images: [image()], layout: 'carousel'}).layout).toBe('carousel')
  })

  it('ignores an unknown layout and uses the given default', () => {
    // Comes from the dataset, so it can hold anything an older schema wrote.
    const stored = JSON.parse('{"layout": "mosaic"}')
    expect(normalizeGallery({images: [image()], ...stored}, {layout: 'carousel'}).layout).toBe(
      'carousel',
    )
  })

  it('survives an empty value', () => {
    expect(normalizeGallery(undefined)).toEqual({
      images: [],
      layout: 'grid',
      columns: DEFAULT_COLUMNS,
      caption: '',
    })
  })
})

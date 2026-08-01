/**
 * Layouts the gallery block can be rendered in.
 *
 * @public
 */
export type GalleryLayout = 'grid' | 'carousel'

/**
 * A Sanity image asset reference as it comes back from GROQ. Dereference the
 * asset (`asset->`) to get `url` and `metadata` — the renderer uses them when
 * they are present.
 *
 * @public
 */
export interface GalleryImageAsset {
  _id?: string
  _ref?: string
  url?: string
  altText?: string | null
  description?: string | null
  title?: string | null
  metadata?: {
    lqip?: string
    dimensions?: {width?: number; height?: number; aspectRatio?: number}
  }
}

/**
 * One image inside a gallery, including the per-image texts editors filled in.
 *
 * @public
 */
export interface GalleryImage {
  _key?: string
  _type?: string
  asset?: GalleryImageAsset
  /** Alternative text — describes the image for screen readers. */
  alt?: string
  /** Visible caption, rendered underneath the image. */
  caption?: string
  /** Photographer or source, rendered next to the caption. */
  credit?: string
  hotspot?: {x: number; y: number; height: number; width: number}
  crop?: {top: number; bottom: number; left: number; right: number}
}

/**
 * The value stored by this plugin's `gallery` object type.
 *
 * @public
 */
export interface GalleryValue {
  _type?: string
  _key?: string
  images?: GalleryImage[]
  layout?: GalleryLayout
  columns?: number
  /** Caption for the gallery as a whole. */
  caption?: string
}

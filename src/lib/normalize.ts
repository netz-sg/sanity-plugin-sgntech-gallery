import type {GalleryImage, GalleryLayout, GalleryValue} from './types'

/** Column counts the grid layout supports. */
export const MIN_COLUMNS = 1
export const MAX_COLUMNS = 6
export const DEFAULT_COLUMNS = 3

/**
 * Keeps a column count inside the supported range and falls back to the default
 * for missing or nonsensical values.
 *
 * @public
 */
export function clampColumns(columns: unknown, fallback: number = DEFAULT_COLUMNS): number {
  const value =
    typeof columns === 'number' && Number.isFinite(columns) ? Math.round(columns) : fallback
  return Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, value))
}

/**
 * Drops images that have no asset attached — editors regularly leave an empty
 * slot behind when they remove an image from the array.
 *
 * @public
 */
export function usableImages(images: GalleryImage[] | undefined): GalleryImage[] {
  if (!Array.isArray(images)) return []
  return images.filter((image) => Boolean(image?.asset))
}

/**
 * The URL to render an image from. Prefers a dereferenced `asset->url`; pass
 * `resolveImageUrl` when you build URLs yourself, for example with
 * `@sanity/image-url`.
 *
 * @public
 */
export function imageUrl(
  image: GalleryImage,
  resolveImageUrl?: (image: GalleryImage) => string | undefined,
): string | undefined {
  const resolved = resolveImageUrl?.(image)
  if (resolved) return resolved
  return image?.asset?.url || undefined
}

/**
 * The text a screen reader should announce. Falls back to the alt text stored on
 * the asset in the Media Library, then to an empty string — an empty `alt` marks
 * the image as decorative, which is better than repeating the caption.
 *
 * @public
 */
export function imageAlt(image: GalleryImage): string {
  return (image?.alt ?? image?.asset?.altText ?? '').trim()
}

/**
 * The caption line rendered underneath an image. Falls back to the alt text so a
 * gallery never shows a blank caption row when only `alt` was filled in.
 *
 * @public
 */
export function imageCaption(image: GalleryImage): string {
  const caption = (image?.caption ?? '').trim()
  if (caption) return caption
  return imageAlt(image)
}

/**
 * Fills in the defaults a renderer needs, so components can rely on every field
 * being present.
 *
 * @public
 */
export function normalizeGallery(
  value: GalleryValue | undefined,
  defaults?: {layout?: GalleryLayout; columns?: number},
): {images: GalleryImage[]; layout: GalleryLayout; columns: number; caption: string} {
  const images = usableImages(value?.images)
  const layout: GalleryLayout =
    value?.layout === 'carousel' || value?.layout === 'grid'
      ? value.layout
      : (defaults?.layout ?? 'grid')

  return {
    images,
    layout,
    columns: clampColumns(value?.columns, defaults?.columns ?? DEFAULT_COLUMNS),
    caption: (value?.caption ?? '').trim(),
  }
}

/**
 * Framework-side entry point: React components for rendering galleries that were
 * built in the Studio. This entry does not import `sanity`, so it can be used in
 * a Next.js, Remix or Astro app without pulling the Studio into the bundle.
 *
 * ```ts
 * import {Gallery} from 'sanity-plugin-sgntech-gallery/render'
 * ```
 *
 * @packageDocumentation
 */

export {Gallery, type GalleryProps} from './render/Gallery'
export {Lightbox, type LightboxProps} from './render/Lightbox'
export {canStep, clampIndex, stepIndex} from './lib/navigation'
export {
  createGalleryPortableTextComponents,
  GalleryBlock,
  galleryPortableTextComponents,
} from './render/portableText'
export {ensureGalleryStyles, galleryStyles} from './render/styles'
export {
  clampColumns,
  DEFAULT_COLUMNS,
  imageAlt,
  imageCaption,
  imageUrl,
  MAX_COLUMNS,
  MIN_COLUMNS,
  normalizeGallery,
  usableImages,
} from './lib/normalize'
export type {GalleryImage, GalleryImageAsset, GalleryLayout, GalleryValue} from './lib/types'

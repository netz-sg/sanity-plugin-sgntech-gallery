import {definePlugin} from 'sanity'

import {createGalleryType, type GalleryTypeOptions} from './schema/gallery'

/**
 * Configuration for {@link gallery}.
 *
 * @public
 */
export type GalleryConfig = GalleryTypeOptions

/**
 * Adds a `gallery` block to Sanity Studio: several images as one Portable Text
 * block, laid out as a grid or a carousel, with alternative text, caption and
 * credit per image.
 *
 * Images come from wherever your Studio gets images — including the Sanity
 * Media Library. Set `disableNew: true` to hide the upload UI and force editors
 * to pick from the library.
 *
 * ```ts
 * import {defineArrayMember, defineConfig, defineField} from 'sanity'
 * import {gallery} from 'sanity-plugin-sgntech-gallery'
 *
 * export default defineConfig({
 *   plugins: [gallery({disableNew: true})],
 *   schema: {
 *     types: [
 *       {
 *         type: 'document',
 *         name: 'article',
 *         fields: [
 *           defineField({
 *             type: 'array',
 *             name: 'body',
 *             of: [defineArrayMember({type: 'block'}), defineArrayMember({type: 'gallery'})],
 *           }),
 *         ],
 *       },
 *     ],
 *   },
 * })
 * ```
 *
 * @public
 */
export const gallery = definePlugin<GalleryConfig | void>((config) => {
  const options = config || {}

  return {
    name: 'sanity-plugin-sgntech-gallery',
    schema: {
      types: [createGalleryType(options)],
    },
  }
})

export {createGalleryType, type GalleryTypeOptions, type MediaLibraryFilter} from './schema/gallery'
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

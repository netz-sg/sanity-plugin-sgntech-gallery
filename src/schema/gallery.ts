import {defineArrayMember, defineField, defineType} from 'sanity'

import {GalleryIcon} from '../components/GalleryIcon'
import type {GalleryLayout} from '../lib/types'

/**
 * A Media Library filter, as documented for `options.mediaLibrary.filters` on
 * image fields.
 *
 * @public
 */
export interface MediaLibraryFilter {
  name: string
  query: string
}

/**
 * Options for {@link createGalleryType}.
 *
 * @public
 */
export interface GalleryTypeOptions {
  /** Schema type name. Defaults to `gallery`. */
  name?: string
  /** Label in the editor's insert menu. Defaults to `Gallery`. */
  title?: string
  /**
   * Hide the upload UI, so editors can only pick assets that already exist in
   * the Sanity Media Library. Defaults to `false`.
   */
  disableNew?: boolean
  /**
   * Media Library filters offered in the asset dialog, each a GROQ filter that
   * runs against the library — for example
   * `{name: 'Press photos', query: 'defined(aspects.pressPhoto)'}`.
   */
  mediaLibraryFilters?: MediaLibraryFilter[]
  /**
   * Restrict which asset sources this field offers. Receives the sources
   * configured for the Studio, same signature as `form.image.assetSources`.
   */
  assetSources?: unknown
  /** Enable the hotspot/crop editor. Defaults to `true`. */
  hotspot?: boolean
  /** Make alternative text mandatory. Defaults to `true`. */
  requireAlt?: boolean
  /** Layouts editors may choose from. Defaults to both. */
  layouts?: GalleryLayout[]
  /** Preselected layout. Defaults to `grid`. */
  defaultLayout?: GalleryLayout
  /** Preselected column count for the grid layout. Defaults to `3`. */
  defaultColumns?: number
  /** Upper limit for the number of images. Unlimited by default. */
  maxImages?: number
}

const LAYOUT_TITLES: Record<GalleryLayout, string> = {
  grid: 'Grid',
  carousel: 'Carousel',
}

/**
 * Creates the `gallery` object type. Use this directly if you want the type
 * without installing the plugin, for example inside another plugin.
 *
 * @public
 */
export function createGalleryType(options: GalleryTypeOptions = {}) {
  const {
    name = 'gallery',
    title = 'Gallery',
    disableNew = false,
    mediaLibraryFilters,
    assetSources,
    hotspot = true,
    requireAlt = true,
    layouts = ['grid', 'carousel'],
    defaultLayout = 'grid',
    defaultColumns = 3,
    maxImages,
  } = options

  const imageOptions: Record<string, unknown> = {hotspot}
  if (disableNew) imageOptions.disableNew = true
  if (mediaLibraryFilters?.length) imageOptions.mediaLibrary = {filters: mediaLibraryFilters}
  if (assetSources) imageOptions.sources = assetSources

  const availableLayouts = layouts.length > 0 ? layouts : (['grid'] as GalleryLayout[])
  const showsGridOptions = availableLayouts.includes('grid')

  return defineType({
    name,
    title,
    type: 'object',
    icon: GalleryIcon,
    fields: [
      defineField({
        name: 'images',
        title: 'Images',
        description: disableNew
          ? 'Pick images from the Media Library.'
          : 'Upload images or pick them from the Media Library.',
        type: 'array',
        of: [
          defineArrayMember({
            type: 'image',
            name: 'galleryImage',
            options: imageOptions,
            fields: [
              defineField({
                name: 'alt',
                title: 'Alternative text',
                description:
                  'Describes the image for screen readers and for when it fails to load. Leave empty only for purely decorative images.',
                type: 'string',
                validation: requireAlt ? (rule) => rule.required() : undefined,
              }),
              defineField({
                name: 'caption',
                title: 'Caption',
                description: 'Shown underneath the image. Falls back to the alternative text.',
                type: 'string',
              }),
              defineField({
                name: 'credit',
                title: 'Credit',
                description: 'Photographer or source, shown next to the caption.',
                type: 'string',
              }),
            ],
            preview: {
              select: {media: 'asset', title: 'caption', subtitle: 'alt'},
            },
          }),
        ],
        options: {layout: 'grid'},
        validation: (rule) => {
          const withMin = rule.min(1).error('A gallery needs at least one image')
          return maxImages ? withMin.max(maxImages) : withMin
        },
      }),
      defineField({
        name: 'layout',
        title: 'Layout',
        type: 'string',
        initialValue: defaultLayout,
        options: {
          list: availableLayouts.map((layout) => ({title: LAYOUT_TITLES[layout], value: layout})),
          layout: 'radio',
          direction: 'horizontal',
        },
        hidden: availableLayouts.length < 2,
      }),
      defineField({
        name: 'columns',
        title: 'Columns',
        description: 'Grid layout only.',
        type: 'number',
        initialValue: defaultColumns,
        options: {list: [1, 2, 3, 4, 5, 6]},
        hidden: ({parent}) => !showsGridOptions || parent?.layout === 'carousel',
        validation: (rule) => rule.min(1).max(6),
      }),
      defineField({
        name: 'caption',
        title: 'Gallery caption',
        description: 'Optional line underneath the whole gallery.',
        type: 'string',
      }),
    ],
    preview: {
      select: {
        images: 'images',
        layout: 'layout',
        caption: 'caption',
        media: 'images.0.asset',
        firstAlt: 'images.0.alt',
      },
      prepare({images, layout, caption, media, firstAlt}) {
        const count = Array.isArray(images) ? images.length : 0
        const layoutTitle = layout === 'carousel' ? 'Carousel' : 'Grid'
        return {
          title: caption || `Gallery · ${count} image${count === 1 ? '' : 's'}`,
          subtitle: caption ? `${layoutTitle} · ${count} images` : firstAlt || layoutTitle,
          media: media ?? GalleryIcon,
        }
      },
    },
  })
}

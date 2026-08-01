import type {GalleryValue} from '../lib/types'
import {Gallery, type GalleryProps} from './Gallery'

type GalleryRenderOptions = Omit<GalleryProps, 'value'>

/**
 * Portable Text block renderer for the `gallery` object type.
 *
 * @public
 */
export function GalleryBlock(props: {
  value: GalleryValue
  options?: GalleryRenderOptions
}): React.JSX.Element | null {
  const {value, options} = props
  return <Gallery value={value} {...options} />
}

/**
 * Drop-in `components` fragment for `@portabletext/react`.
 *
 * @example
 * ```tsx
 * import {PortableText} from '@portabletext/react'
 * import {galleryPortableTextComponents} from 'sanity-plugin-sgntech-gallery/render'
 *
 * <PortableText value={article.body} components={galleryPortableTextComponents} />
 * ```
 *
 * @public
 */
export const galleryPortableTextComponents = {
  types: {
    gallery: ({value}: {value: GalleryValue}) => <GalleryBlock value={value} />,
  },
}

/**
 * Same as {@link galleryPortableTextComponents}, but for a custom schema type
 * name or with fixed rendering options — for instance a `resolveImageUrl` built
 * on `@sanity/image-url`.
 *
 * @public
 */
export function createGalleryPortableTextComponents(
  options?: GalleryRenderOptions & {typeName?: string},
): {types: Record<string, (props: {value: GalleryValue}) => React.JSX.Element | null>} {
  const {typeName = 'gallery', ...rest} = options || {}
  return {
    types: {
      [typeName]: ({value}: {value: GalleryValue}) => <GalleryBlock value={value} options={rest} />,
    },
  }
}

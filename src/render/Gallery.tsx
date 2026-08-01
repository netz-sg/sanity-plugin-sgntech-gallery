import {useCallback, useEffect, useRef, useState} from 'react'

import {imageAlt, imageCaption, imageUrl, normalizeGallery} from '../lib/normalize'
import type {GalleryImage, GalleryLayout, GalleryValue} from '../lib/types'
import {ensureGalleryStyles} from './styles'

/**
 * Props for {@link Gallery}.
 *
 * @public
 */
export interface GalleryProps {
  /** The `gallery` value from Sanity. */
  value: GalleryValue
  /** Overrides the layout the editor picked. */
  layout?: GalleryLayout
  /** Overrides the column count the editor picked (grid only). */
  columns?: number
  /** Added to the wrapping element, next to `sgn-gallery`. */
  className?: string
  /** Adds the structural stylesheet to the document. Defaults to `true`. */
  injectStyles?: boolean
  /** Build your own image URLs, for example with `@sanity/image-url`. */
  resolveImageUrl?: (image: GalleryImage) => string | undefined
  /** Passed to the `sizes` attribute of every image. */
  sizes?: string
  /** Loading strategy for the images. Defaults to `lazy`. */
  loading?: 'lazy' | 'eager'
  /** Render captions underneath each image. Defaults to `true`. */
  showCaptions?: boolean
  /** Show previous/next buttons in the carousel layout. Defaults to `true`. */
  controls?: boolean
  /** Replace the `<img>` element, for example with `next/image`. */
  renderImage?: (
    image: GalleryImage,
    context: {src?: string; alt: string; index: number},
  ) => React.ReactNode
  /** Accessible name of the gallery. Defaults to the gallery caption. */
  label?: string
}

/**
 * Renders a gallery as a grid or a scroll-snapping carousel.
 *
 * The markup is intentionally plain — `figure`/`figcaption` inside a list — and
 * the stylesheet only handles structure. Colours, fonts and spacing come from
 * your design via CSS custom properties, so the block fits into any site
 * without restyling. See the readme for the full list of variables.
 *
 * @public
 */
export function Gallery(props: GalleryProps): React.JSX.Element | null {
  const {
    value,
    className,
    injectStyles = true,
    resolveImageUrl,
    sizes,
    loading = 'lazy',
    showCaptions = true,
    controls = true,
    renderImage,
    label,
  } = props

  const gallery = normalizeGallery(value, {layout: props.layout, columns: props.columns})
  const layout = props.layout ?? gallery.layout
  const columns = props.columns ?? gallery.columns
  const listRef = useRef<HTMLUListElement>(null)
  const [scrollState, setScrollState] = useState({atStart: true, atEnd: false})

  useEffect(() => {
    if (injectStyles) ensureGalleryStyles()
  }, [injectStyles])

  const updateScrollState = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const maxScroll = list.scrollWidth - list.clientWidth
    setScrollState({
      atStart: list.scrollLeft <= 1,
      atEnd: maxScroll <= 1 || list.scrollLeft >= maxScroll - 1,
    })
  }, [])

  useEffect(() => {
    if (layout !== 'carousel') return undefined
    const list = listRef.current
    if (!list) return undefined

    updateScrollState()
    list.addEventListener('scroll', updateScrollState, {passive: true})
    window.addEventListener('resize', updateScrollState)

    return () => {
      list.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [layout, updateScrollState, gallery.images.length])

  const scrollByPage = useCallback((direction: 1 | -1) => {
    const list = listRef.current
    if (!list) return
    list.scrollBy({left: direction * list.clientWidth, behavior: 'smooth'})
  }, [])

  if (gallery.images.length === 0) return null

  const isCarousel = layout === 'carousel'
  const accessibleName = label ?? gallery.caption ?? undefined

  return (
    <figure
      className={className ? `sgn-gallery ${className}` : 'sgn-gallery'}
      data-layout={layout}
      style={{['--sgn-gallery-columns' as string]: String(columns)}}
    >
      <ul
        ref={listRef}
        className={`sgn-gallery__list sgn-gallery__list--${isCarousel ? 'carousel' : 'grid'}`}
        aria-label={accessibleName}
        role={isCarousel ? 'group' : undefined}
        // A horizontally scrollable region must be reachable by keyboard (WCAG 2.1.1),
        // otherwise keyboard users cannot scroll the carousel at all.
        tabIndex={isCarousel ? 0 : undefined}
      >
        {gallery.images.map((image, index) => {
          const src = imageUrl(image, resolveImageUrl)
          const alt = imageAlt(image)
          const caption = showCaptions ? imageCaption(image) : ''
          const credit = (image.credit ?? '').trim()

          return (
            <li className="sgn-gallery__item" key={image._key ?? `${src}-${index}`}>
              <figure className="sgn-gallery__figure">
                {renderImage ? (
                  renderImage(image, {src, alt, index})
                ) : (
                  <img
                    className="sgn-gallery__image"
                    src={src}
                    alt={alt}
                    sizes={sizes}
                    loading={loading}
                    decoding="async"
                    width={image.asset?.metadata?.dimensions?.width}
                    height={image.asset?.metadata?.dimensions?.height}
                  />
                )}

                {(caption || credit) && (
                  <figcaption className="sgn-gallery__caption">
                    {caption}
                    {credit && <span className="sgn-gallery__credit">{credit}</span>}
                  </figcaption>
                )}
              </figure>
            </li>
          )
        })}
      </ul>

      {isCarousel && controls && gallery.images.length > 1 && (
        <div className="sgn-gallery__controls">
          <button
            type="button"
            className="sgn-gallery__control"
            onClick={() => scrollByPage(-1)}
            disabled={scrollState.atStart}
            aria-label="Previous images"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            type="button"
            className="sgn-gallery__control"
            onClick={() => scrollByPage(1)}
            disabled={scrollState.atEnd}
            aria-label="Next images"
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>
      )}

      {gallery.caption && (
        <figcaption className="sgn-gallery__footer">{gallery.caption}</figcaption>
      )}
    </figure>
  )
}

import {useCallback, useEffect, useRef, useState} from 'react'

import {canStep, stepIndex} from '../lib/navigation'
import {imageAlt, imageCaption, imageUrl, normalizeGallery} from '../lib/normalize'
import type {GalleryImage, GalleryLayout, GalleryValue} from '../lib/types'
import {Lightbox} from './Lightbox'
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
  /** Build the larger URL used inside the lightbox. Defaults to `resolveImageUrl`. */
  resolveLightboxUrl?: (image: GalleryImage) => string | undefined
  /** Passed to the `sizes` attribute of every image. */
  sizes?: string
  /** Loading strategy for the images. Defaults to `lazy`. */
  loading?: 'lazy' | 'eager'
  /** Render captions underneath each image. Defaults to `true`. */
  showCaptions?: boolean
  /** Previous/next buttons in the carousel. Defaults to `true`. */
  controls?: boolean
  /** Dot indicators underneath the carousel. Defaults to `true`. */
  indicators?: boolean
  /** Open images full screen on click. Defaults to `true`. */
  lightbox?: boolean
  /** Wrap around at the first and last image. Defaults to `false`. */
  loop?: boolean
  /** Replace the `<img>` element, for example with `next/image`. */
  renderImage?: (
    image: GalleryImage,
    context: {src?: string; alt: string; index: number},
  ) => React.ReactNode
  /** Accessible name of the gallery. Defaults to the gallery caption. */
  label?: string
  /** Labels for the buttons, so the gallery can speak your site's language. */
  labels?: {
    previous?: string
    next?: string
    close?: string
    goTo?: (index: number) => string
    open?: (alt: string) => string
  }
}

const DEFAULT_LABELS = {
  previous: 'Previous image',
  next: 'Next image',
  close: 'Close',
  goTo: (index: number) => `Go to image ${index + 1}`,
  open: (alt: string) => (alt ? `Open image full screen: ${alt}` : 'Open image full screen'),
}

/**
 * Renders a gallery as a grid or as a carousel you step through one image at a
 * time, with arrows and dot indicators. Clicking an image opens it full screen.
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
    resolveLightboxUrl,
    sizes,
    loading = 'lazy',
    showCaptions = true,
    controls = true,
    indicators = true,
    lightbox = true,
    loop = false,
    renderImage,
    label,
  } = props

  const labels = {...DEFAULT_LABELS, ...props.labels}
  const gallery = normalizeGallery(value, {layout: props.layout, columns: props.columns})
  const layout = props.layout ?? gallery.layout
  const columns = props.columns ?? gallery.columns
  const count = gallery.images.length

  const listRef = useRef<HTMLUListElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  useEffect(() => {
    if (injectStyles) ensureGalleryStyles()
  }, [injectStyles])

  const readActiveIndex = useCallback(() => {
    const list = listRef.current
    if (!list) return
    const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > .sgn-gallery__item'))
    if (items.length === 0) return

    const origin = items[0].offsetLeft
    let closest = 0
    let smallest = Number.POSITIVE_INFINITY

    items.forEach((item, index) => {
      const distance = Math.abs(item.offsetLeft - origin - list.scrollLeft)
      if (distance < smallest) {
        smallest = distance
        closest = index
      }
    })

    setActiveIndex(closest)
  }, [])

  useEffect(() => {
    if (layout !== 'carousel') return undefined
    const list = listRef.current
    if (!list) return undefined

    readActiveIndex()
    list.addEventListener('scroll', readActiveIndex, {passive: true})
    window.addEventListener('resize', readActiveIndex)

    return () => {
      list.removeEventListener('scroll', readActiveIndex)
      window.removeEventListener('resize', readActiveIndex)
    }
  }, [layout, readActiveIndex, count])

  const scrollToIndex = useCallback((index: number) => {
    const list = listRef.current
    if (!list) return
    const items = Array.from(list.querySelectorAll<HTMLElement>(':scope > .sgn-gallery__item'))
    const target = items[index]
    if (!target) return

    list.scrollTo({left: target.offsetLeft - items[0].offsetLeft, behavior: 'smooth'})
    setActiveIndex(index)
  }, [])

  const step = useCallback(
    (delta: number) => scrollToIndex(stepIndex(activeIndex, delta, count, loop)),
    [activeIndex, count, loop, scrollToIndex],
  )

  if (count === 0) return null

  const isCarousel = layout === 'carousel'
  const accessibleName = label ?? gallery.caption ?? undefined
  const showNav = isCarousel && count > 1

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

          const picture = renderImage ? (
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
          )

          return (
            <li className="sgn-gallery__item" key={image._key ?? `${src}-${index}`}>
              <figure className="sgn-gallery__figure">
                {lightbox ? (
                  <button
                    type="button"
                    className="sgn-gallery__trigger"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={labels.open(alt)}
                  >
                    {picture}
                  </button>
                ) : (
                  picture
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

      {showNav && (controls || indicators) && (
        <div className="sgn-gallery__controls">
          {controls && (
            <button
              type="button"
              className="sgn-gallery__control"
              onClick={() => step(-1)}
              disabled={!canStep(activeIndex, -1, count, loop)}
              aria-label={labels.previous}
            >
              <span aria-hidden="true">‹</span>
            </button>
          )}

          {indicators && (
            <div className="sgn-gallery__dots">
              {gallery.images.map((image, index) => (
                <button
                  key={image._key ?? `dot-${index}`}
                  type="button"
                  className="sgn-gallery__dot"
                  onClick={() => scrollToIndex(index)}
                  aria-label={labels.goTo(index)}
                  aria-current={index === activeIndex ? 'true' : undefined}
                />
              ))}
            </div>
          )}

          {controls && (
            <button
              type="button"
              className="sgn-gallery__control"
              onClick={() => step(1)}
              disabled={!canStep(activeIndex, 1, count, loop)}
              aria-label={labels.next}
            >
              <span aria-hidden="true">›</span>
            </button>
          )}
        </div>
      )}

      {gallery.caption && (
        <figcaption className="sgn-gallery__footer">{gallery.caption}</figcaption>
      )}

      {lightbox && (
        <Lightbox
          images={gallery.images}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
          resolveImageUrl={resolveLightboxUrl ?? resolveImageUrl}
          labels={{close: labels.close, previous: labels.previous, next: labels.next}}
        />
      )}
    </figure>
  )
}

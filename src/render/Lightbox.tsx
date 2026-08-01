import {useCallback, useEffect, useRef} from 'react'

import {canStep, stepIndex} from '../lib/navigation'
import {imageAlt, imageCaption, imageUrl} from '../lib/normalize'
import type {GalleryImage} from '../lib/types'

/**
 * Props for {@link Lightbox}.
 *
 * @public
 */
export interface LightboxProps {
  images: GalleryImage[]
  /** Index of the image on show. `null` keeps the lightbox closed. */
  index: number | null
  onClose: () => void
  onIndexChange: (index: number) => void
  resolveImageUrl?: (image: GalleryImage) => string | undefined
  /** Wrap around at the first and last image. Defaults to `true`. */
  loop?: boolean
  /** Labels, so the lightbox can speak your site's language. */
  labels?: {close?: string; previous?: string; next?: string}
}

/**
 * Full-screen viewer for a gallery, built on the native `<dialog>` element — it
 * brings the top layer, the backdrop, focus trapping and Escape-to-close with
 * it, so no focus-management library is needed.
 *
 * @public
 */
export function Lightbox(props: LightboxProps): React.JSX.Element | null {
  const {images, index, onClose, onIndexChange, resolveImageUrl, loop = true, labels} = props
  const dialogRef = useRef<HTMLDialogElement>(null)
  const isOpen = index !== null && index >= 0 && index < images.length

  const close = useCallback(() => {
    onClose()
  }, [onClose])

  const step = useCallback(
    (delta: number) => {
      if (index === null) return
      onIndexChange(stepIndex(index, delta, images.length, loop))
    },
    [index, images.length, loop, onIndexChange],
  )

  // Open and close the dialog imperatively — `showModal()` is what puts it in
  // the top layer; rendering `open` as an attribute would not.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) dialog.showModal()
    if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  // Closing on a backdrop click: the click lands on the dialog element itself,
  // never on its contents. Bound imperatively so the dialog keeps its role.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    const onDialogClick = (event: MouseEvent) => {
      if (event.target === dialog) close()
    }

    dialog.addEventListener('click', onDialogClick)
    return () => dialog.removeEventListener('click', onDialogClick)
  }, [close])

  useEffect(() => {
    if (!isOpen) return undefined

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, step])

  if (images.length === 0) return null

  const image = index === null ? undefined : images[index]
  const src = image ? imageUrl(image, resolveImageUrl) : undefined
  const caption = image ? imageCaption(image) : ''
  const credit = image ? (image.credit ?? '').trim() : ''

  return (
    <dialog
      ref={dialogRef}
      className="sgn-gallery__lightbox"
      aria-label="Image viewer"
      onClose={close}
    >
      {image && (
        <div className="sgn-gallery__lightbox-inner">
          <button
            type="button"
            className="sgn-gallery__lightbox-close"
            onClick={close}
            aria-label={labels?.close ?? 'Close'}
          >
            <span aria-hidden="true">×</span>
          </button>

          <img className="sgn-gallery__lightbox-image" src={src} alt={imageAlt(image)} />

          {(caption || credit) && (
            <p className="sgn-gallery__lightbox-caption">
              {caption}
              {credit && <span className="sgn-gallery__credit">{credit}</span>}
            </p>
          )}

          {images.length > 1 && (
            <div className="sgn-gallery__lightbox-nav">
              <button
                type="button"
                className="sgn-gallery__control"
                onClick={() => step(-1)}
                disabled={!canStep(index ?? 0, -1, images.length, loop)}
                aria-label={labels?.previous ?? 'Previous image'}
              >
                <span aria-hidden="true">‹</span>
              </button>

              <span className="sgn-gallery__lightbox-counter">
                {(index ?? 0) + 1} / {images.length}
              </span>

              <button
                type="button"
                className="sgn-gallery__control"
                onClick={() => step(1)}
                disabled={!canStep(index ?? 0, 1, images.length, loop)}
                aria-label={labels?.next ?? 'Next image'}
              >
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
      )}
    </dialog>
  )
}

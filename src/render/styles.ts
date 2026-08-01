/**
 * Structural CSS for the gallery.
 *
 * Deliberately design-agnostic: no colours, no fonts, no shadows. Everything
 * inherits from the surrounding page, and every value that could reasonably
 * differ between designs is a CSS custom property. All selectors are single
 * classes, so your own stylesheet overrides them without `!important`.
 *
 * @public
 */
export const galleryStyles = `
.sgn-gallery {
  --sgn-gallery-gap: 1rem;
  --sgn-gallery-columns: 3;
  --sgn-gallery-radius: 0;
  --sgn-gallery-aspect: auto;
  --sgn-gallery-object-fit: cover;
  --sgn-gallery-caption-gap: 0.5rem;
  --sgn-gallery-caption-size: 0.875em;
  --sgn-gallery-caption-opacity: 0.75;
  --sgn-gallery-slide-width: 100%;
  --sgn-gallery-control-size: 2.25rem;
  --sgn-gallery-control-radius: 999px;
  --sgn-gallery-dot-size: 0.5rem;
  --sgn-gallery-dot-gap: 0.5rem;
  --sgn-gallery-lightbox-backdrop: rgba(0, 0, 0, 0.82);
  --sgn-gallery-lightbox-bg: transparent;
  --sgn-gallery-lightbox-color: #fff;
  --sgn-gallery-lightbox-padding: 2rem;

  margin: 0;
  color: inherit;
  font: inherit;
}

.sgn-gallery__list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.sgn-gallery__list--grid {
  display: grid;
  grid-template-columns: repeat(var(--sgn-gallery-columns), minmax(0, 1fr));
  gap: var(--sgn-gallery-gap);
}

.sgn-gallery__list--carousel {
  display: flex;
  gap: var(--sgn-gallery-gap);
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  overscroll-behavior-x: contain;
  -webkit-overflow-scrolling: touch;
}

.sgn-gallery__list--carousel > .sgn-gallery__item {
  flex: 0 0 var(--sgn-gallery-slide-width);
  scroll-snap-align: start;
}

.sgn-gallery__figure {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: var(--sgn-gallery-caption-gap);
  height: 100%;
}

.sgn-gallery__image {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: var(--sgn-gallery-aspect);
  object-fit: var(--sgn-gallery-object-fit);
  border-radius: var(--sgn-gallery-radius);
  background-color: color-mix(in srgb, currentColor 8%, transparent);
}

.sgn-gallery__caption {
  font-size: var(--sgn-gallery-caption-size);
  line-height: 1.4;
  opacity: var(--sgn-gallery-caption-opacity);
}

.sgn-gallery__credit {
  opacity: 0.8;
}

.sgn-gallery__credit::before {
  content: ' · ';
}

.sgn-gallery__footer {
  margin-top: var(--sgn-gallery-caption-gap);
  font-size: var(--sgn-gallery-caption-size);
  line-height: 1.4;
  opacity: var(--sgn-gallery-caption-opacity);
}

.sgn-gallery__trigger {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  cursor: zoom-in;
}

.sgn-gallery__controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  margin-top: var(--sgn-gallery-caption-gap);
}

.sgn-gallery__dots {
  display: flex;
  align-items: center;
  gap: var(--sgn-gallery-dot-gap);
}

.sgn-gallery__dot {
  width: var(--sgn-gallery-dot-size);
  height: var(--sgn-gallery-dot-size);
  padding: 0;
  border: 1px solid currentColor;
  border-radius: 999px;
  background: transparent;
  opacity: 0.45;
  cursor: pointer;
}

.sgn-gallery__dot[aria-current='true'] {
  background: currentColor;
  opacity: 1;
}

.sgn-gallery__control {
  width: var(--sgn-gallery-control-size);
  height: var(--sgn-gallery-control-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  cursor: pointer;
  color: inherit;
  font: inherit;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: var(--sgn-gallery-control-radius);
}

.sgn-gallery__control[disabled] {
  opacity: 0.35;
  cursor: default;
}

@media (prefers-reduced-motion: reduce) {
  .sgn-gallery__list--carousel {
    scroll-behavior: auto;
  }
}

/* Lightbox — a native <dialog>, so it lives in the top layer and traps focus. */
.sgn-gallery__lightbox {
  box-sizing: border-box;
  width: 100vw;
  max-width: 100vw;
  height: 100dvh;
  max-height: 100dvh;
  margin: 0;
  padding: var(--sgn-gallery-lightbox-padding);
  border: 0;
  background: var(--sgn-gallery-lightbox-bg);
  color: var(--sgn-gallery-lightbox-color);
  font: inherit;
  overflow: hidden;
}

.sgn-gallery__lightbox::backdrop {
  background: var(--sgn-gallery-lightbox-backdrop);
}

.sgn-gallery__lightbox-inner {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.sgn-gallery__lightbox-image {
  max-width: 100%;
  max-height: calc(100dvh - 12rem);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: var(--sgn-gallery-radius);
}

.sgn-gallery__lightbox-caption {
  margin: 0;
  max-width: 60ch;
  text-align: center;
  font-size: var(--sgn-gallery-caption-size);
  line-height: 1.4;
  opacity: var(--sgn-gallery-caption-opacity);
}

.sgn-gallery__lightbox-nav {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.sgn-gallery__lightbox-counter {
  font-size: var(--sgn-gallery-caption-size);
  font-variant-numeric: tabular-nums;
  opacity: var(--sgn-gallery-caption-opacity);
}

.sgn-gallery__lightbox-close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  width: var(--sgn-gallery-control-size);
  height: var(--sgn-gallery-control-size);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  font: inherit;
  font-size: 1.5rem;
  line-height: 1;
  color: inherit;
  background: transparent;
  border: 1px solid currentColor;
  border-radius: var(--sgn-gallery-control-radius);
  cursor: pointer;
}
`

const STYLE_ELEMENT_ID = 'sgn-gallery-styles'

/**
 * Adds {@link galleryStyles} to the document once. Called automatically by
 * `Gallery` unless you pass `injectStyles={false}` and ship the CSS yourself.
 *
 * @public
 */
export function ensureGalleryStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(STYLE_ELEMENT_ID)) return

  const style = document.createElement('style')
  style.id = STYLE_ELEMENT_ID
  style.textContent = galleryStyles
  document.head.appendChild(style)
}

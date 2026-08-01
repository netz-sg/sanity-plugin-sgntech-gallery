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
  --sgn-gallery-slide-width: min(100%, 34rem);
  --sgn-gallery-control-size: 2.25rem;
  --sgn-gallery-control-radius: 999px;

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

.sgn-gallery__controls {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
  margin-top: var(--sgn-gallery-caption-gap);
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

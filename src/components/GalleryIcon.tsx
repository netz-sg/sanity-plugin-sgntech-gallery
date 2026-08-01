/**
 * Stacked-images glyph, drawn to match the stroke weight of `@sanity/icons`.
 */
export function GalleryIcon(): React.JSX.Element {
  return (
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 25 25"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-sanity-icon="gallery"
    >
      <rect x="3.5" y="6.5" width="14" height="12" rx="1.5" />
      <path d="M7.5 18.5l4.5-5 3.5 3.5 2-2 3 3.5" />
      <circle cx="8" cy="10" r="1.2" />
      <path d="M7.5 4.5h11a2 2 0 0 1 2 2v9" />
    </svg>
  )
}

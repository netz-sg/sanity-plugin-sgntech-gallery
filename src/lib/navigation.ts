/**
 * Keeps an index inside `[0, count - 1]`, wrapping around when `loop` is set.
 * Returns `0` for an empty gallery.
 *
 * @public
 */
export function clampIndex(index: number, count: number, loop = false): number {
  if (count <= 0) return 0
  if (!Number.isFinite(index)) return 0

  const rounded = Math.round(index)
  if (loop) return ((rounded % count) + count) % count
  return Math.min(count - 1, Math.max(0, rounded))
}

/**
 * The index reached by stepping `delta` slides from `current`.
 *
 * @public
 */
export function stepIndex(current: number, delta: number, count: number, loop = false): number {
  return clampIndex(current + delta, count, loop)
}

/**
 * Whether stepping in a direction is possible. Always true while looping.
 *
 * @public
 */
export function canStep(current: number, delta: number, count: number, loop = false): boolean {
  if (count <= 1) return false
  if (loop) return true
  return stepIndex(current, delta, count, false) !== clampIndex(current, count, false)
}

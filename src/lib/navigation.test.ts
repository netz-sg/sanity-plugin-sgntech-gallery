import {describe, expect, it} from 'vitest'

import {canStep, clampIndex, stepIndex} from './navigation'

describe('clampIndex', () => {
  it('keeps an index inside the range', () => {
    expect(clampIndex(2, 5)).toBe(2)
    expect(clampIndex(-3, 5)).toBe(0)
    expect(clampIndex(9, 5)).toBe(4)
  })

  it('wraps around when looping', () => {
    expect(clampIndex(5, 5, true)).toBe(0)
    expect(clampIndex(-1, 5, true)).toBe(4)
    expect(clampIndex(7, 5, true)).toBe(2)
  })

  it('survives an empty gallery and unusable input', () => {
    expect(clampIndex(3, 0)).toBe(0)
    expect(clampIndex(Number.NaN, 5)).toBe(0)
  })
})

describe('stepIndex', () => {
  it('steps forwards and backwards', () => {
    expect(stepIndex(1, 1, 4)).toBe(2)
    expect(stepIndex(1, -1, 4)).toBe(0)
  })

  it('stops at the ends without looping', () => {
    expect(stepIndex(3, 1, 4)).toBe(3)
    expect(stepIndex(0, -1, 4)).toBe(0)
  })

  it('wraps at the ends when looping', () => {
    expect(stepIndex(3, 1, 4, true)).toBe(0)
    expect(stepIndex(0, -1, 4, true)).toBe(3)
  })
})

describe('canStep', () => {
  it('is false at the ends without looping', () => {
    expect(canStep(0, -1, 4)).toBe(false)
    expect(canStep(3, 1, 4)).toBe(false)
    expect(canStep(1, 1, 4)).toBe(true)
  })

  it('is always true while looping', () => {
    expect(canStep(0, -1, 4, true)).toBe(true)
    expect(canStep(3, 1, 4, true)).toBe(true)
  })

  it('is false for a single image', () => {
    expect(canStep(0, 1, 1)).toBe(false)
    expect(canStep(0, 1, 1, true)).toBe(false)
  })
})

import { describe, expect, it } from 'vitest'
import { layoutHoldOrbit } from './geometry'

describe('layoutHoldOrbit', () => {
  it('一项只排一圈，文字在正上方', () => {
    const laid = layoutHoldOrbit(1)
    expect(laid.slots).toHaveLength(1)
    expect(laid.slots[0].angle).toBe(-90)
    expect(laid.slots[0].sector.sweep).toBe(360)
    expect(laid.rings[0]).toBeGreaterThan(laid.rings[1])
  })

  it('多项时更久的功能在更外圈，并绕圆心分开', () => {
    const laid = layoutHoldOrbit(2)
    expect(laid.slots).toHaveLength(2)
    expect(laid.slots[1].sector.outer).toBeGreaterThan(laid.slots[0].sector.outer)
    expect(laid.slots[1].angle).not.toBe(laid.slots[0].angle)
  })
})

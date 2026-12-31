import { describe, expect, it } from 'vitest'
import { STROKES, engineFaults, pinHeight, strokePoints } from './engineLab'
import { DRIVES, bestGear, judgeGear } from './gearboxLab'
import { MATERIALS, PARTS, telling } from './materialLab'
import { BLANK, SAFETY, SPEEDS, TARGET, safetyRight, turnPass } from './turningLab'

describe('grade 11 labs', () => {
  it('knows the four strokes and names what is wrong', () => {
    STROKES.forEach((stroke) => expect(engineFaults(stroke, stroke)).toEqual([]))
    expect(engineFaults(STROKES[2], { piston: 'up', intake: true, exhaust: false })).toEqual(['chiều đi của pít tông', 'xu páp nạp'])
    expect(STROKES.filter((stroke) => !stroke.intake && !stroke.exhaust)).toHaveLength(2)
    expect(pinHeight(0) - pinHeight(180)).toBeCloseTo(90) // S = 2R
    expect(4 * strokePoints(0, true)).toBe(100)
  })

  it('turns a 34 mm blank to 30 mm at one of the speeds only', () => {
    expect(SPEEDS.filter((speed) => !['fast', 'slow'].includes(turnPass(BLANK, 1, speed).state))).toEqual([1000])
    expect(turnPass(BLANK, 1.5, 1000)).toMatchObject({ diameter: 31, state: 'more' })
    expect(turnPass(31, 0.5, 1000)).toMatchObject({ diameter: TARGET, state: 'done' })
    expect(turnPass(31, 1, 1000).state).toBe('scrap')
    expect(turnPass(BLANK, 2, 1000).state).toBe('deep')
    expect(safetyRight(SAFETY.filter((item) => item.right).map((item) => item.id))).toBe(true)
    expect(safetyRight(SAFETY.map((item) => item.id))).toBe(false)
  })

  it('has one best gear for each drive', () => {
    expect(DRIVES.map(bestGear)).toEqual([1, 4, 5, 3])
    DRIVES.forEach((drive) => expect([1, 2, 3, 4, 5].filter((gear) => judgeGear(gear, drive) === 'good')).toHaveLength(1))
    expect(judgeGear(5, DRIVES[0])).toBe('stall')
    expect(judgeGear(4, DRIVES[3])).toBe('weak')
  })

  it('lets the tests tell every two materials apart', () => {
    MATERIALS.forEach((first, at) => MATERIALS.slice(at + 1).forEach((second) => expect(telling(first.id, second.id).length, `${first.name}/${second.name}`).toBeGreaterThan(0)))
    PARTS.forEach((part) => expect(MATERIALS.map((item) => item.id)).toContain(part.answer))
  })
})

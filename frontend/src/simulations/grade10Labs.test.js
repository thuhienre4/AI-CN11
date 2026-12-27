import { describe, expect, it } from 'vitest'
import { SECTION_TASKS, checkHatch, cutFaceLines, pictures, splitSolid } from './cutLab'
import { MATERIALS, SHELF_MISSIONS, SUPPORTS, THICKNESSES, missionPoints, shelfAdvice, testShelf } from './shelfLab'
import { HOME_MISSIONS, INPUTS, OUTPUTS, checkHome, homePoints } from './smartHome'
import { fullSection, makeSolid } from '../utils/drawingGeometry'

const cubes = ({ size, ...shape }) => {
  const { has } = makeSolid({ size, ...shape })
  let count = 0
  for (let x = 0; x < size[0]; x += 1) for (let y = 0; y < size[1]; y += 1) for (let z = 0; z < size[2]; z += 1) if (has(x, y, z)) count += 1
  return count
}

describe('cutting workshop', () => {
  it.each(SECTION_TASKS.map((task) => [task.id, task]))('%s: three different pictures, exact hatching, halves add up', (id, task) => {
    const list = pictures(task)
    expect(new Set(list.map((item) => JSON.stringify([Object.keys(item.lines).sort(), Object.keys(item.hatch)]))).size).toBe(3)
    const { lines, hatch } = fullSection(task, task.cut)
    Object.keys(cutFaceLines(hatch)).forEach((key) => expect(lines[key]).toBe('visible'))
    expect(checkHatch(task, hatch)).toMatchObject({ correct: true, points: 60 })
    expect(checkHatch(task, {}).points).toBe(0)
    const { kept, removed } = splitSolid(task, task.cut)
    expect(cubes(kept) + cubes(removed)).toBe(cubes(task))
    expect(splitSolid(task, 0).removed).toBeNull()
  })
})

describe('bookshelf test', () => {
  const designs = MATERIALS.flatMap(({ id }) => THICKNESSES.flatMap((thickness) => SUPPORTS.map((supports) => ({ material: id, thickness, supports }))))
  it.each(SHELF_MISSIONS.map((mission) => [mission.id, mission]))('%s can be solved, but not by any design', (id, mission) => {
    const solved = designs.filter((design) => testShelf(design, mission).passed).length
    expect(solved).toBeGreaterThanOrEqual(2)
    expect(solved).toBeLessThanOrEqual(designs.length / 3)
  })
  it('matches a hand calculation: pine 18 mm on two supports under 40 kg sags about 8 mm', () => {
    const result = testShelf({ material: 'pine', thickness: 18, supports: 2 }, { load: 40, budget: 1e6 })
    expect(result.sag).toBeCloseTo(8.07, 1)
    expect(result.checks).toEqual({ strong: true, stiff: false, cheap: true })
    expect(shelfAdvice(result)).toMatch(/võng/)
  })
  it('takes 20 points per failed test, down to 40', () => expect([1, 2, 3, 4, 9].map(missionPoints)).toEqual([100, 80, 60, 40, 40]))
})

describe('smart house', () => {
  it('uses only parts that exist and scores each part', () => {
    HOME_MISSIONS.forEach((mission) => {
      expect(INPUTS.some((item) => item.id === mission.input)).toBe(true)
      expect(OUTPUTS.some((item) => item.id === mission.output)).toBe(true)
      expect(checkHome(mission, mission).correct).toBe(true)
    })
    expect(homePoints(HOME_MISSIONS.map((mission) => checkHome(mission, mission)))).toBe(100)
    const wrongLoop = checkHome(HOME_MISSIONS[1], { ...HOME_MISSIONS[1], loop: false })
    expect(wrongLoop).toMatchObject({ right: 2, total: 3, correct: false })
  })
})

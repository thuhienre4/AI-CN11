import { describe, expect, it } from 'vitest'
import { CUT_TASKS, checkHatch, cutFaceLines, pictures, splitSolid } from './cutLab'
import { FILTER_MISSIONS, MATERIALS, filterAdvice, filterPoints, testFilter } from './filterLab'
import { HOME_MISSIONS, INPUTS, OUTPUTS, checkHome, homePoints } from './smartHome'
import { fullSection, makeSolid } from '../utils/drawingGeometry'

const cubes = ({ size, ...shape }) => {
  const { has } = makeSolid({ size, ...shape })
  let count = 0
  for (let x = 0; x < size[0]; x += 1) for (let y = 0; y < size[1]; y += 1) for (let z = 0; z < size[2]; z += 1) if (has(x, y, z)) count += 1
  return count
}

describe('cutting workshop', () => {
  it.each(CUT_TASKS.map((task) => [task.id, task]))('%s: three different pictures, exact hatching, halves add up', (id, task) => {
    const list = pictures(task)
    expect(new Set(list.map((item) => JSON.stringify([Object.keys(item.lines).sort(), Object.keys(item.hatch)]))).size).toBe(3)
    const { lines, hatch } = fullSection(task, task.cut)
    Object.keys(cutFaceLines(hatch)).forEach((key) => expect(lines[key]).toBe('visible'))
    expect(checkHatch(task, hatch)).toMatchObject({ correct: true, points: 50 })
    expect(checkHatch(task, {}).points).toBe(0)
    const { kept, removed } = splitSolid(task, task.cut)
    expect(cubes(kept) + cubes(removed)).toBe(cubes(task))
    expect(splitSolid(task, 0).removed).toBeNull()
  })
})

describe('water filter', () => {
  // Every stack of one to four different layers
  const grow = (stack) => [stack, ...(stack.length < 4 ? MATERIALS.filter(({ id }) => !stack.includes(id)).flatMap(({ id }) => grow([...stack, id])) : [])]
  const stacks = grow([]).slice(1)
  it.each(FILTER_MISSIONS.map((mission) => [mission.id, mission]))('%s can be solved, but only by few stacks', (id, mission) => {
    const solved = stacks.filter((stack) => testFilter(stack, mission).passed).length
    expect(solved).toBeGreaterThanOrEqual(1)
    expect(solved).toBeLessThanOrEqual(stacks.length / 10)
  })
  it('needs coarse layers above fine ones', () => {
    const [, pond] = FILTER_MISSIONS
    expect(testFilter(['gravel', 'sand', 'quartz', 'carbon'], pond).passed).toBe(true)
    const upsideDown = testFilter(['carbon', 'quartz', 'sand', 'gravel'], pond)
    expect(upsideDown.checks.flow).toBe(false)
    expect(filterAdvice(upsideDown)).toMatch(/Than hoạt tính bị tắc/)
    expect([filterPoints(1, true), filterPoints(2, false), filterPoints(9, true)]).toEqual([100, 65, 55])
  })
})

describe('technical systems', () => {
  it('uses only parts that exist and scores each part', () => {
    HOME_MISSIONS.forEach((mission) => {
      expect(INPUTS.some((item) => item.id === mission.input)).toBe(true)
      expect(OUTPUTS.some((item) => item.id === mission.output)).toBe(true)
      expect(checkHome(mission, mission).correct).toBe(true)
    })
    expect(homePoints(HOME_MISSIONS.map((mission) => checkHome(mission, mission)))).toBe(100)
    const wrongLoop = checkHome(HOME_MISSIONS[3], { ...HOME_MISSIONS[3], loop: false })
    expect(wrongLoop).toMatchObject({ right: 2, total: 3, correct: false })
  })
})

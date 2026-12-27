import { describe, expect, it } from 'vitest'
import { BLOCK_MISSIONS, blockPoints, boardShape, emptyBoard, wrongViews } from './blockLab'
import { HOUSE, VIEW_MISSIONS, project, sketchPoints, vanishingPoints, viewReached } from './perspectiveLab'
import { NUT_ROUNDS, PART_COUNT, THREAD_MISSIONS, checkLines, threadPoints } from './threadLab'
import { PLAN_MISSIONS, areaOf, checkPlan, wallSlots } from './planLab'
import { makeSolid } from '../utils/drawingGeometry'

describe('block building', () => {
  it.each(BLOCK_MISSIONS.map((mission) => [mission.id, mission]))('%s: the target matches, an empty or changed board does not', (id, { board, ask }) => {
    expect(wrongViews(board, board)).toEqual([])
    expect(wrongViews(emptyBoard(), board)).toHaveLength(3)
    const { has } = makeSolid(boardShape(board))
    board.forEach((row, y) => row.forEach((height, x) => [0, 1, 2].forEach((z) => expect(has(x, y, z)).toBe(z < height))))
    expect(ask.options[ask.answer]).toBeTruthy()
  })
  it('scores the stack and the question', () => {
    expect([blockPoints(0, true), blockPoints(1, false), blockPoints(9, true)]).toEqual([100, 55, 60])
  })
})

describe('perspective camera', () => {
  const slopeMeets = (from, to, view) => {
    const [[x1, y1], [x2, y2]] = [project(from, view), project(to, view)]
    return x1 - (y1 * (x2 - x1)) / (y2 - y1)
  }
  const [w, d] = [HOUSE.width / 2, HOUSE.depth / 2]
  it.each([[1.6, 30], [6, 45], [0.4, 35]])('level edges meet the horizon at the vanishing points (eye %d m, turn %d°)', (eye, turn) => {
    const view = { eye, turn }
    const [left, right] = vanishingPoints(view)
    for (const h of [0, HOUSE.height]) {
      expect(slopeMeets([-w, -d, h], [w, -d, h], view)).toBeCloseTo(left, 6)
      expect(slopeMeets([w, -d, h], [w, d, h], view)).toBeCloseTo(right, 6)
    }
  })
  it('facing the front: one vanishing point and a true rectangle', () => {
    const view = { eye: 1.6, turn: 0 }
    expect(vanishingPoints(view)).toEqual([0])
    expect(slopeMeets([w, -d, 3], [w, d, 3], view)).toBeCloseTo(0, 6)
    expect(project([-w, -d, 3], view)[1]).toBeCloseTo(project([w, -d, 3], view)[1], 9)
  })
  it('has missions that are not solved by the starting view, each with one right answer', () => {
    const ranges = VIEW_MISSIONS.map((mission) => ({ eye: mission.eye[0], turn: mission.turn[1] }))
    ranges.forEach((view, index) => expect(viewReached(VIEW_MISSIONS[index], view)).toBe(true))
    expect([0, 1, 9].map(sketchPoints)).toEqual([25, 20, 5])
    VIEW_MISSIONS.forEach((mission) => {
      expect(viewReached(mission, { eye: 3, turn: 15 })).toBe(false)
      expect(mission.options[mission.answer]).toBeTruthy()
    })
  })
})

describe('threads', () => {
  it('scores the conventions and the nuts', () => {
    const all = THREAD_MISSIONS.map((mission) => checkLines(mission, Object.fromEntries(mission.parts.map((part) => [part.id, part.line]))).length)
    expect(all.reduce((sum, count) => sum + count, 0)).toBe(PART_COUNT)
    expect(threadPoints(PART_COUNT, 4)).toBe(100)
    expect(checkLines(THREAD_MISSIONS[2], { crest: 'thick', root: 'thin', limit: 'dash' })).toEqual(['limit'])
    // Only the nut with the very same designation fits
    NUT_ROUNDS.forEach((round) => { expect(round.options[round.answer]).toBe(round.bolt); expect(new Set(round.options).size).toBe(4) })
  })
})

describe('floor plan', () => {
  const solve = (mission, doors, main) => {
    const slots = wallSlots(mission.rooms, mission.open)
    const find = (a, b) => slots.filter((slot) => slot.rooms.includes(a) && slot.rooms.includes(b)).pop()
    const placed = Object.fromEntries(doors.map(([a, b]) => [find(a, b).id, 'door']))
    placed[find(mission.entry, 'out').id] = main
    mission.lit.forEach((room) => { placed[slots.find((slot) => slot.rooms.includes(room) && slot.rooms.includes('out') && !placed[slot.id]).id] = 'window' })
    return placed
  }
  const doors = [[['vs', 'hanh'], ['bep', 'thang'], ['khach', 'hanh']], [['ngu1', 'chung'], ['vs1', 'chung'], ['ngu2', 'chung'], ['bep', 'chung'], ['vs2', 'chung']]]
  it('each house can be solved, and the broken rule is named', () => {
    PLAN_MISSIONS.forEach((mission, index) => {
      expect(checkPlan(mission, solve(mission, doors[index], 'double'))).toEqual({ main: true, reach: true, single: true, light: true })
      expect(checkPlan(mission, solve(mission, doors[index], 'door')).main).toBe(false)
      expect(checkPlan(mission, solve(mission, doors[index].slice(1), 'double')).reach).toBe(false)
      expect(checkPlan(mission, {})).toMatchObject({ main: false, reach: false, light: false })
    })
  })
  it('has no wall between the hall and the stairs', () => {
    const [house] = PLAN_MISSIONS
    expect(wallSlots(house.rooms, house.open).some(({ rooms }) => rooms.includes('hanh') && rooms.includes('thang'))).toBe(false)
  })
  it('has rooms that do not overlap, the textbook area, and right answers', () => {
    PLAN_MISSIONS.forEach(({ rooms, area, open }) => {
      rooms.forEach((a, index) => rooms.slice(index + 1).forEach((b) => {
        const over = (axis) => Math.min(a.rect[axis] + a.rect[axis + 2], b.rect[axis] + b.rect[axis + 2]) - Math.max(a.rect[axis], b.rect[axis])
        expect(over(0) > 0 && over(1) > 0).toBe(false)
      }))
      expect(area.options[area.answer]).toBe(`${areaOf(rooms.find((room) => room.id === area.room)).toFixed(1).replace('.', ',')} m²`)
      const ids = wallSlots(rooms, open).map((slot) => slot.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
    expect(PLAN_MISSIONS[1].rooms.reduce((sum, room) => sum + areaOf(room), 0)).toBeCloseTo(90, 6)
  })
})

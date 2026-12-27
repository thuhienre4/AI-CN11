import { describe, expect, it } from 'vitest'
import { BLOCK_MISSIONS, blockPoints, boardShape, drawnLength, emptyBoard, wrongViews } from './blockLab'
import { HOUSE, VIEW_MISSIONS, project, vanishingPoints, viewReached } from './perspectiveLab'
import { NUT_ROUNDS, PART_COUNT, THREAD_MISSIONS, checkLines, threadPoints } from './threadLab'
import { PLAN_MISSIONS, areaOf, checkPlan, wallSlots } from './planLab'
import { makeSolid } from '../utils/drawingGeometry'

describe('block building', () => {
  it.each(BLOCK_MISSIONS.map((mission) => [mission.id, mission]))('%s: the target matches, an empty or changed board does not', (id, { board, kind, ask }) => {
    expect(wrongViews(board, board)).toEqual([])
    expect(wrongViews(emptyBoard(), board)).toHaveLength(3)
    const { has } = makeSolid(boardShape(board))
    board.forEach((row, y) => row.forEach((height, x) => [0, 1, 2].forEach((z) => expect(has(x, y, z)).toBe(z < height))))
    expect(ask.options).toContain(drawnLength(kind, ask.axis))
  })
  it('halves only the width in cabinet projection', () => {
    expect([drawnLength('iso', 'y'), drawnLength('oblique', 'y'), drawnLength('oblique', 'x')]).toEqual([30, 15, 30])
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
    expect(threadPoints(PART_COUNT, 3)).toBe(100)
    expect(checkLines(THREAD_MISSIONS[2], { crest: 'thick', root: 'thin', limit: 'dash' })).toEqual(['limit'])
    // Only the nut with the very same designation fits
    NUT_ROUNDS.forEach((round) => { expect(round.nuts[round.answer]).toBe(round.bolt); expect(new Set(round.nuts).size).toBe(4) })
  })
})

describe('floor plan', () => {
  const solve = (mission, pairs, windows) => {
    const slots = wallSlots(mission.rooms)
    const find = (a, b) => slots.find((slot) => slot.rooms.includes(a) && slot.rooms.includes(b))
    const placed = Object.fromEntries(pairs.map(([a, b]) => [find(a, b).id, 'door']))
    windows.forEach((room) => { placed[slots.find((slot) => slot.rooms.includes(room) && slot.rooms.includes('out') && !placed[slot.id]).id] = 'window' })
    return placed
  }
  const all = (result) => Object.values(result).every(Boolean)
  it('each house can be solved, and fails when empty', () => {
    const [small, middle, large] = PLAN_MISSIONS
    expect(all(checkPlan(small, solve(small, [['khach', 'out'], ['khach', 'ngu']], ['khach', 'ngu'])))).toBe(true)
    expect(all(checkPlan(middle, solve(middle, [['khach', 'out'], ['khach', 'ngu'], ['khach', 'bep'], ['ngu', 'vs']], ['khach', 'ngu', 'bep', 'vs'])))).toBe(true)
    expect(all(checkPlan(large, solve(large, [['khach', 'out'], ['khach', 'ngu'], ['khach', 'bep'], ['bep', 'viec'], ['ngu', 'vs']], ['khach', 'ngu', 'bep', 'viec', 'vs'])))).toBe(true)
    PLAN_MISSIONS.forEach((mission) => expect(all(checkPlan(mission, {}))).toBe(false))
  })
  it('names the rule that is broken', () => {
    const [, middle, large] = PLAN_MISSIONS
    expect(checkPlan(middle, solve(middle, [['khach', 'out'], ['khach', 'ngu'], ['khach', 'bep'], ['bep', 'vs']], ['khach', 'ngu', 'bep', 'vs']))).toEqual({ reach: true, main: true, light: true, outer: true, clean: false })
    expect(checkPlan(large, solve(large, [['khach', 'out'], ['khach', 'ngu'], ['khach', 'bep'], ['ngu', 'viec'], ['ngu', 'vs']], ['khach', 'ngu', 'bep', 'viec', 'vs'])).quiet).toBe(false)
  })
  it('has rooms that fill the house without overlap, and areas that match the answers', () => {
    PLAN_MISSIONS.forEach(({ rooms, ask }) => {
      const right = Math.max(...rooms.map(({ rect }) => rect[0] + rect[2]))
      const bottom = Math.max(...rooms.map(({ rect }) => rect[1] + rect[3]))
      expect(rooms.reduce((sum, room) => sum + areaOf(room), 0)).toBeCloseTo((right * bottom) / 1e6, 6)
      const area = areaOf(rooms.find((room) => room.id === ask.room))
      expect(ask.options[ask.answer]).toBe(`${area.toFixed(1).replace('.', ',')} m²`)
      const ids = wallSlots(rooms).map((slot) => slot.id)
      expect(new Set(ids).size).toBe(ids.length)
    })
  })
})

import { describe, expect, it } from 'vitest'
import { VIEWS, breakViews, compareDrawing, fullSection, isometricSignature, joinLines, segmentsBetween, threeViews, viewsSignature } from '../utils/drawingGeometry'
import { CALCULATIONS, DRAWING_OBJECTS, PAPER_TASKS, SECTION_TASKS, findDrawingObject, parseNumber, readingChoices } from './drawingPractice'

const lines = (segments, type) => joinLines(segments).filter((line) => line.type === type).map(({ u1, v1, u2, v2 }) => [u1, v1, u2, v2])

describe('drawing geometry', () => {
  it('draws the lengthways groove as the textbook example describes it', () => {
    const views = threeViews(findDrawingObject('ranh-doc'))
    expect(lines(views.front, 'hidden')).toEqual([[0, 2, 6, 2]])
    expect(lines(views.top, 'hidden')).toEqual([])
    expect(lines(views.top, 'visible')).toContainEqual([0, 1, 6, 1])
    expect(lines(views.top, 'visible')).toContainEqual([0, 3, 6, 3])
    expect(lines(views.left, 'hidden')).toEqual([])
    expect(lines(views.left, 'visible')).toContainEqual([1, 2, 3, 2])
  })

  it('takes the side view from the left, with the front on its right', () => {
    const views = threeViews(findDrawingObject('chu-l'))
    expect(lines(views.left, 'hidden')).toEqual([[0, 1, 3, 1]])
    // A corner cut at the front right is hidden from the left and falls on the right half.
    expect(lines(threeViews(findDrawingObject('cat-goc')).left, 'hidden')).toEqual([[2, 2, 4, 2], [2, 2, 2, 4]])
  })

  it('dashes a through hole in the two views that do not see it', () => {
    const views = threeViews(findDrawingObject('tam-lo'))
    expect(lines(views.front, 'hidden')).toEqual([[2, 0, 2, 2], [4, 0, 4, 2]])
    expect(lines(views.left, 'hidden')).toEqual([[1, 0, 1, 2], [3, 0, 3, 2]])
  })

  it('hatches only the material on the cutting plane', () => {
    const box = SECTION_TASKS.find((task) => task.id === 'cat-hop')
    const { lines: seen, hatch } = fullSection(box, box.cut)
    expect(Object.keys(hatch)).toHaveLength(12)
    expect(hatch['2:2']).toBeUndefined()
    expect(lines(seen, 'visible')).toContainEqual([1, 1, 5, 1])
    expect(lines(seen, 'visible')).toContainEqual([0, 4, 6, 4])
  })

  it('splits a stroke into unit segments and refuses slanted ones', () => {
    expect(segmentsBetween({ u: 3, v: 1 }, { u: 1, v: 1 })).toEqual(['h:1:1', 'h:2:1'])
    expect(segmentsBetween({ u: 0, v: 0 }, { u: 1, v: 1 })).toBeNull()
    expect(segmentsBetween({ u: 1, v: 1 }, { u: 1, v: 1 })).toBeNull()
  })

  it('tells missing, extra and wrong lines apart', () => {
    const result = compareDrawing({ a: 'visible', b: 'hidden', c: 'visible' }, { a: 'visible', b: 'visible', d: 'hidden' })
    expect(result).toEqual({ missing: ['c'], wrongType: ['b'], extra: ['d'], correct: false })
  })
})

describe('drawing practice content', () => {
  it('has distinct objects', () => {
    expect(new Set(DRAWING_OBJECTS.map((item) => item.id)).size).toBe(DRAWING_OBJECTS.length)
    expect(new Set(DRAWING_OBJECTS.map(viewsSignature)).size).toBe(DRAWING_OBJECTS.length)
  })

  it.each(DRAWING_OBJECTS)('$name: faults to find and one matching picture', (object) => {
    const answer = threeViews(object)
    const broken = breakViews(answer)
    const results = VIEWS.map(({ id }) => compareDrawing(answer[id], broken[id]))
    expect(results.some((item) => item.missing.length)).toBe(true)
    expect(results.some((item) => item.wrongType.length)).toBe(true)
    expect(results.some((item) => item.extra.length)).toBe(true)

    const { choices, correct } = readingChoices(object)
    expect(choices).toHaveLength(4)
    expect(choices.map(viewsSignature).filter((item) => item === viewsSignature(object))).toHaveLength(1)
    expect(viewsSignature(choices[correct])).toBe(viewsSignature(object))
    expect(new Set(choices.map(isometricSignature)).size).toBe(4)
  })

  it.each(SECTION_TASKS)('$name: the plane cuts some material and leaves a gap', (task) => {
    const cells = Object.keys(fullSection(task, task.cut).hatch).length
    expect(cells).toBeGreaterThan(0)
    expect(cells).toBeLessThan(task.size[0] * task.size[2])
  })

  it.each(CALCULATIONS)('$title: gives usable numbers', ({ make }) => {
    for (let index = 0; index < 200; index += 1) {
      const { prompt, answer, explain } = make(Math.random)
      expect(answer).toBeGreaterThan(0)
      expect(parseNumber(String(Math.round(answer * 1000) / 1000).replace('.', ','))).toBeCloseTo(answer, 3)
      expect(prompt + explain).not.toMatch(/undefined|NaN/)
    }
  })

  it('covers lessons 8 to 16 with three paper tasks each, marked out of 10', () => {
    for (let lesson = 8; lesson <= 16; lesson += 1) expect(PAPER_TASKS.filter((task) => task.lesson === lesson)).toHaveLength(3)
    PAPER_TASKS.forEach((task) => {
      expect(task.criteria.reduce((sum, [points]) => sum + points, 0), task.id).toBe(10)
      if (task.object) expect(findDrawingObject(task.object), task.id).toBeTruthy()
    })
  })
})

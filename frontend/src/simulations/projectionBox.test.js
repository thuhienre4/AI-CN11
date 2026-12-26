import { describe, expect, it } from 'vitest'
import { DRAWING_OBJECTS } from '../data/drawingPractice'
import {
  BOX_VIEWS, VIEW_IDS, boxScore, finishObject, makeCards, placeCard, sheetLines, startBox, submitLines, submitPlacement, toLines, toggleLine,
} from './projectionBox'

const put = (state, view, slot = BOX_VIEWS[view].slot) =>
  placeCard({ ...state, selected: state.cards.findIndex((card) => card.view === view && !card.wrong) }, slot)
const placeAll = (state) => VIEW_IDS.reduce((current, view) => put(current, view), state)
const markHidden = (state) => sheetLines(state.objectId).filter((line) => line.type === 'hidden').reduce((current, line) => toggleLine(current, line.id), state)

describe('projection box', () => {
  it.each(DRAWING_OBJECTS.map((item) => [item.id, item]))('%s: five cards, at least one hidden line, full marks when right', (id, object) => {
    const cards = makeCards(object)
    expect(cards).toHaveLength(5)
    expect(cards.filter((card) => !card.wrong).map((card) => card.view).sort()).toEqual([...VIEW_IDS].sort())
    const real = new Set(cards.filter((card) => !card.wrong).map((card) => card.outline))
    cards.filter((card) => card.wrong).forEach((card) => expect(real.has(card.outline)).toBe(false))

    const lines = sheetLines(id)
    expect(lines.some((line) => line.type === 'hidden')).toBe(true)
    expect(new Set(lines.map((line) => line.id)).size).toBe(lines.length)

    let state = toLines(submitPlacement(placeAll({ ...startBox('guided', id), step: 'place' })))
    expect(state.step).toBe('lines')
    state = finishObject(submitLines(markHidden(state)))
    expect(state.step).toBe('done')
    expect(boxScore(state)).toMatchObject({ points: 100, passed: true })
  })

  it('rejects the third-angle layout, explains it, and keeps the first score after a correction', () => {
    let state = { ...startBox('guided', 'chu-l'), step: 'place' }
    state = submitPlacement(put(put(put(state, 'front'), 'top', 'above'), 'left', 'leftSide'))
    expect(state.placeCheck).toMatchObject({ correct: false, points: 20 })
    expect(state.placeCheck.errors).toEqual([BOX_VIEWS.top.rule, BOX_VIEWS.left.rule])
    expect(toLines(state).step).toBe('place')
    state = submitPlacement(put(put(state, 'top'), 'left'))
    expect(state.placeCheck.correct).toBe(true)
    expect(state.placeScore).toBe(20)
  })

  it('does not reward leaving every line solid or making every line dashed', () => {
    const ready = toLines(submitPlacement(placeAll({ ...startBox('guided', 'tam-lo'), step: 'place' })))
    expect(submitLines(ready).lineScore).toBe(0)
    expect(submitLines(sheetLines('tam-lo').reduce((state, line) => toggleLine(state, line.id), ready)).lineScore).toBe(0)
  })

  it('runs an exam of three objects with one check each', () => {
    let state = startBox('exam', undefined, Math.random, 0)
    expect(state.queue.map((id) => DRAWING_OBJECTS.find((item) => item.id === id).level)).toEqual(['Dễ', 'Trung bình', 'Khó'])
    for (let index = 0; index < 3; index += 1) {
      state = submitPlacement(placeAll(state))
      expect(placeCard(state, 'centre')).toBe(state)
      state = submitLines(toLines(state))
      expect(toggleLine(state, sheetLines(state.objectId)[0].id)).toBe(state)
      state = finishObject(state, Math.random, 60000)
    }
    expect(boxScore(state)).toEqual({ points: 60, passed: false, seconds: 60 })
  })

  it('holds three cards at most and gives a card back', () => {
    let state = placeAll({ ...startBox('guided', 'chu-l'), step: 'place' })
    const spare = state.cards.findIndex((card) => card.wrong)
    expect(Object.keys(placeCard({ ...state, selected: spare }, 'above').placed)).toHaveLength(3)
    state = placeCard(state, 'centre')
    expect(state.placed.centre).toBeUndefined()
  })
})

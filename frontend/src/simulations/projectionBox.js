// The rules behind the projection box lab (Công nghệ 10, Bài 9): which card goes where on a first-angle sheet,
// which lines are hidden, and the score. Pure functions; the page and the 3D scene only draw what these return.
import { DRAWING_OBJECTS, findDrawingObject } from '../data/drawingPractice'
import { joinLines, mirrorShape, threeViews, turnShape, viewSize } from '../utils/drawingGeometry'

export const BOX_VIEWS = {
  front: { label: 'Hình chiếu đứng', from: 'Chiếu từ trước', slot: 'centre', colour: '#1d4ed8', rule: 'Hình chiếu đứng đặt ở giữa, làm gốc để đặt hai hình còn lại.' },
  top: { label: 'Hình chiếu bằng', from: 'Chiếu từ trên', slot: 'below', colour: '#047857', rule: 'Hình chiếu bằng nhìn từ trên, đặt bên dưới hình chiếu đứng.' },
  left: { label: 'Hình chiếu cạnh', from: 'Chiếu từ trái', slot: 'right', colour: '#c2410c', rule: 'Hình chiếu cạnh nhìn từ trái, đặt bên phải hình chiếu đứng.' },
}
export const VIEW_IDS = Object.keys(BOX_VIEWS)
export const SLOTS = { above: 'Phía trên', leftSide: 'Bên trái', centre: 'Ở giữa', right: 'Bên phải', below: 'Phía dưới' }
const viewOfSlot = (slot) => VIEW_IDS.find((id) => BOX_VIEWS[id].slot === slot)

export const PLACE_POINTS = 60
export const LINE_POINTS = 40

const outline = (segments) => Object.keys(segments).sort().join(' ')
const shuffle = (list, random) => {
  const copy = [...list]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1))
    ;[copy[index], copy[other]] = [copy[other], copy[index]]
  }
  return copy
}

/** Three true views and two that do not belong. Cards show every line solid, so line types stay a later question. */
export function makeCards(object, random = Math.random) {
  const views = threeViews(object)
  const card = (view, segments, shape, wrong) => ({ view, segments, size: viewSize(shape, view), outline: outline(segments), wrong })
  const cards = VIEW_IDS.map((id) => card(id, views[id], object))
  const turned = turnShape(object)
  const behind = threeViews(turned)
  const upsideDown = threeViews(mirrorShape(object, 1))
  const spare = [
    card('left', behind.left, turned, 'Đây là hình nhìn từ bên phải, không phải từ bên trái.'),
    card('front', behind.front, turned, 'Đây là hình nhìn từ phía sau, không phải từ phía trước.'),
    card('top', upsideDown.top, object, 'Hình này lật ngược phía trước và phía sau.'),
    ...shuffle(DRAWING_OBJECTS.filter((item) => item.id !== object.id), random)
      .flatMap((item) => VIEW_IDS.map((id) => card(id, threeViews(item)[id], item, 'Hình này không phải của vật thể đang xét.'))),
  ]
  const used = new Set(cards.map((item) => item.outline))
  spare.forEach((item) => {
    if (cards.length === 5 || used.has(item.outline)) return
    used.add(item.outline)
    cards.push(item)
  })
  return shuffle(cards, random)
}

const startObject = (id, random) => ({
  objectId: id, cards: makeCards(findDrawingObject(id), random), placed: {}, selected: null,
  placeCheck: null, placeScore: null, hidden: [], lineCheck: null, lineScore: null,
})

const pickOne = (level, random) => {
  const list = DRAWING_OBJECTS.filter((item) => item.level === level)
  return list[Math.floor(random() * list.length)].id
}

/** Guided: the chosen object. Exam: one easy, one medium and one hard object, each checked once. */
export function startBox(mode, objectId = DRAWING_OBJECTS[0].id, random = Math.random, now = Date.now()) {
  const queue = mode === 'exam' ? ['Dễ', 'Trung bình', 'Khó'].map((level) => pickOne(level, random)) : [objectId]
  return { mode, queue, index: 0, step: mode === 'exam' ? 'place' : 'project', results: [], startedAt: now, finishedAt: null, ...startObject(queue[0], random) }
}

/** Puts the selected card in a slot; with nothing selected, takes the card back out. */
export function placeCard(state, slot) {
  if (state.step !== 'place' || (state.mode === 'exam' && state.placeCheck)) return state
  const placed = { ...state.placed }
  if (state.selected === null) {
    if (placed[slot] === undefined) return state
    delete placed[slot]
  } else {
    Object.keys(placed).forEach((key) => { if (placed[key] === state.selected) delete placed[key] })
    if (placed[slot] === undefined && Object.keys(placed).length === 3) return state
    placed[slot] = state.selected
  }
  return { ...state, placed, selected: null, placeCheck: null }
}

export function checkPlacement(state) {
  const errors = []
  const slots = {}
  const answers = Object.fromEntries(state.cards.filter((card) => !card.wrong).map((card) => [card.view, card]))
  Object.entries(state.placed).forEach(([slot, index]) => {
    const card = state.cards[index]
    const wanted = viewOfSlot(slot)
    // Two views of a solid can look the same; either card is then right
    slots[slot] = Boolean(wanted) && answers[wanted].outline === card.outline
    if (!slots[slot]) errors.push(card.wrong || BOX_VIEWS[card.view].rule)
  })
  const right = Object.values(slots).filter(Boolean).length
  return { slots, errors: [...new Set(errors)], correct: right === 3, points: Math.round((PLACE_POINTS * right) / 3) }
}

export const submitPlacement = (state) => {
  if (state.step !== 'place' || Object.keys(state.placed).length !== 3 || state.placeCheck) return state
  const check = checkPlacement(state)
  return { ...state, selected: null, placeCheck: check, placeScore: state.placeScore ?? check.points }
}

/** Straight lines of the three views with a stable id and their true type. */
export function sheetLines(objectId) {
  const views = threeViews(findDrawingObject(objectId))
  return VIEW_IDS.flatMap((view) => joinLines(views[view]).map((line) => ({ ...line, view, id: `${view}/${line.keys[0]}` })))
}

export const toLines = (state) => (state.placeCheck && (state.placeCheck.correct || state.mode === 'exam') ? { ...state, step: 'lines' } : state)

export function toggleLine(state, id) {
  if (state.step !== 'lines' || state.lineCheck?.correct || (state.mode === 'exam' && state.lineCheck)) return state
  return { ...state, lineCheck: null, hidden: state.hidden.includes(id) ? state.hidden.filter((item) => item !== id) : [...state.hidden, id] }
}

export function submitLines(state) {
  if (state.step !== 'lines' || state.lineCheck) return state
  const lines = sheetLines(state.objectId)
  const wrong = lines.filter((line) => (line.type === 'hidden') !== state.hidden.includes(line.id)).map((line) => line.id)
  const total = lines.filter((line) => line.type === 'hidden').length
  const points = Math.round(LINE_POINTS * Math.max(0, 1 - wrong.length / total))
  return { ...state, lineCheck: { wrong, correct: !wrong.length }, lineScore: state.lineScore ?? points }
}

/** Closes this object: the next one in an exam, or the result. */
export function finishObject(state, random = Math.random, now = Date.now()) {
  if (state.step !== 'lines' || !state.lineCheck || (state.mode === 'guided' && !state.lineCheck.correct)) return state
  const results = [...state.results, { objectId: state.objectId, place: state.placeScore, lines: state.lineScore, points: state.placeScore + state.lineScore }]
  const index = state.index + 1
  if (index < state.queue.length) return { ...state, results, index, step: 'place', ...startObject(state.queue[index], random) }
  return { ...state, results, step: 'done', finishedAt: now }
}

export function boxScore(state) {
  const points = Math.round(state.results.reduce((sum, item) => sum + item.points, 0) / Math.max(1, state.results.length))
  return { points, passed: points >= 70, seconds: Math.round(((state.finishedAt ?? state.startedAt) - state.startedAt) / 1000) }
}

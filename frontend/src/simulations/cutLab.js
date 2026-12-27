// The cutting workshop (Công nghệ 10, Bài 10): cut a hollow solid, mark the cut material, tell a section view
// (hình cắt: cut face plus what is seen behind it) from a cut face alone (mặt cắt).
import { SECTION_TASKS } from '../data/drawingPractice'
import { fullSection, segmentKey, threeViews } from '../utils/drawingGeometry'

export const HATCH_POINTS = 60
export const PICK_POINTS = 40

/** Only the outline of the cut material: the segments between a hatched cell and an empty one. */
export function cutFaceLines(hatch) {
  const lines = {}
  const has = (u, v) => Boolean(hatch[`${u}:${v}`])
  Object.keys(hatch).forEach((key) => {
    const [u, v] = key.split(':').map(Number)
    if (!has(u, v - 1)) lines[segmentKey('h', u, v)] = 'visible'
    if (!has(u, v + 1)) lines[segmentKey('h', u, v + 1)] = 'visible'
    if (!has(u - 1, v)) lines[segmentKey('v', u, v)] = 'visible'
    if (!has(u + 1, v)) lines[segmentKey('v', u + 1, v)] = 'visible'
  })
  return lines
}

export function pictures(task) {
  const { lines, hatch } = fullSection(task, task.cut)
  return [
    { id: 'section', lines, hatch, note: 'Hình cắt: có mặt cắt và cả các cạnh nhìn thấy phía sau.' },
    { id: 'face', lines: cutFaceLines(hatch), hatch, note: 'Đây là mặt cắt: chỉ có phần vật liệu bị cắt.' },
    { id: 'front', lines: threeViews(task).front, hatch: {}, note: 'Đây là hình chiếu đứng: chưa cắt nên còn nét đứt.' },
  ]
}

export function checkHatch(task, cells) {
  const { hatch } = fullSection(task, task.cut)
  const missing = Object.keys(hatch).filter((key) => !cells[key])
  const extra = Object.keys(cells).filter((key) => cells[key] && !hatch[key])
  const total = Object.keys(hatch).length
  return { missing, extra, correct: !missing.length && !extra.length, points: Math.round(HATCH_POINTS * Math.max(0, 1 - (missing.length + extra.length) / total)) }
}

/** The solid left behind the knife at `at`, and the part taken away in front of it. */
export function splitSolid(task, at) {
  const [length, width, height] = task.size
  return {
    kept: { size: task.size, cuts: [...task.cuts, ...(at > 0 ? [[0, length, 0, at, 0, height]] : [])] },
    removed: at > 0 ? { size: task.size, cuts: [...task.cuts, [0, length, at, width, 0, height]] } : null,
  }
}

export { SECTION_TASKS }

// The cutting workshop (Công nghệ 10, Bài 10): cut a hollow solid, mark the cut material, tell a section view
// (hình cắt: cut face plus what is seen behind it) from a cut face alone (mặt cắt).
import { fullSection, segmentKey, threeViews } from '../utils/drawingGeometry'

export const HATCH_POINTS = 50
export const PICK_POINTS = 30
export const ASK_POINTS = 20

// The textbook's three parts on a square grid; round holes are drawn square. The plane y = cut goes through the hollow part.
export const CUT_TASKS = [
  { id: 'gia-do', name: 'Giá đỡ (Hình 10.10)', size: [8, 6, 4], cut: 3, cuts: [[1, 7, 1, 5, 1, 4], [3, 5, 2, 4, 0, 1], [3, 5, 0, 1, 3, 4]],
    note: 'Hộp hở nắp, đáy có lỗ vuông, thành trước có rãnh.', hint: 'Lòng hộp và lỗ ở đáy là phần rỗng, không gạch.',
    ask: { text: 'Trên hình chiếu bằng, vị trí mặt phẳng cắt A – A vẽ bằng nét gì?', options: ['Nét đứt mảnh', 'Nét gạch dài chấm đậm', 'Nét lượn sóng'], answer: 1, why: 'Gọi là nét cắt. Kèm hai mũi tên chỉ hướng chiếu và chữ hoa A.' } },
  { id: 'de', name: 'Đế (Hình 10.16)', size: [10, 6, 5], cut: 3,
    cuts: [[0, 4, 0, 6, 2, 5], [8, 10, 0, 6, 2, 5], [4, 8, 0, 1, 2, 5], [4, 8, 5, 6, 2, 5], [5, 7, 2, 4, 0, 5], [0, 2, 2, 4, 0, 2]],
    note: 'Đế có rãnh bên trái, thân ở trên, lỗ thông suốt giữa thân.', hint: 'Rãnh bên trái và lỗ giữa thân là phần rỗng, không gạch.',
    ask: { text: 'Dùng một mặt phẳng cắt toàn bộ vật thể thì được loại hình cắt nào?', options: ['Hình cắt toàn bộ', 'Hình cắt một nửa', 'Hình cắt cục bộ'], answer: 0, why: 'Hình cắt toàn bộ dùng một mặt phẳng cắt hết vật thể.' } },
  { id: 'goi-do', name: 'Gối đỡ (Hình 10.17)', size: [10, 6, 5], cut: 3,
    cuts: [[0, 2, 0, 6, 2, 5], [8, 10, 0, 6, 2, 5], [4, 6, 2, 4, 0, 5], [0, 1, 2, 4, 0, 2], [9, 10, 2, 4, 0, 2]],
    note: 'Đối xứng hai bên, lỗ thông suốt ở giữa, hai đầu đế có rãnh.', hint: 'Hai rãnh ở đầu đế và lỗ giữa là phần rỗng, không gạch.',
    ask: { text: 'Gối đỡ đối xứng: vẽ nửa hình chiếu ghép nửa hình cắt thì gọi là gì?', options: ['Hình cắt cục bộ', 'Mặt cắt chập', 'Hình cắt một nửa'], answer: 2, why: 'Hình cắt một nửa (bán phần) dùng cho vật thể đối xứng.' } },
]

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
    { id: 'section', lines, hatch, note: 'Hình cắt gồm mặt cắt và hình chiếu của phần vật thể còn lại.' },
    { id: 'face', lines: cutFaceLines(hatch), hatch, note: 'Đây là mặt cắt: chỉ có phần vật thể nằm trên mặt phẳng cắt.' },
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

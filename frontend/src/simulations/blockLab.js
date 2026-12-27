// Block building (Công nghệ 10, Bài 11): read three views, stack cubes on a 3 × 3 board, see the axonometric picture.
import { VIEWS, compareDrawing, threeViews } from '../utils/drawingGeometry'

export const SIDE = 3
export const emptyBoard = () => Array.from({ length: SIDE }, () => Array(SIDE).fill(0))

// `board[y][x]` = height of the stack; y = 0 is the row nearest the viewer. `kind`: axonometric picture shown.
// Parts follow the textbook figures, with slopes made into steps so that they can be built from cubes of 10 mm.
export const BLOCK_MISSIONS = [
  { id: 'hop', name: 'Khối hộp trên đế (Hình 11.12)', kind: 'iso', board: [[1, 1, 1], [1, 3, 1], [1, 1, 1]],
    ask: { text: 'Ba góc trục đo của hình chiếu trục đo vuông góc đều bằng bao nhiêu?', options: ['90°', '120°', '135°'], answer: 1, why: 'Cả ba góc bằng 120°. Hệ số biến dạng quy ước p = q = r = 1.' } },
  { id: 'u', name: 'Khối chữ U (theo Hình 11.1)', kind: 'oblique', board: [[3, 0, 2], [3, 0, 2], [3, 3, 2]],
    ask: { text: 'Chiều rộng 30 mm của khối vẽ dài bao nhiêu trên hình chiếu trục đo xiên góc cân?', options: ['15 mm', '30 mm', '45 mm'], answer: 0, why: 'Xiên góc cân: p = r = 1, q = 0,5. Chỉ chiều rộng (trục O′y′) giảm một nửa.' } },
  { id: 'de', name: 'Đế có lỗ (theo Hình 11.19)', kind: 'iso', board: [[1, 2, 3], [1, 0, 3], [1, 2, 3]],
    ask: { text: 'Gắn hệ trục Oxyz vào vật thể xong, bước vẽ tiếp theo là gì?', options: ['Tô đậm các cạnh thấy', 'Vẽ lỗ và rãnh', 'Vẽ hình hộp chữ nhật bao ngoài'], answer: 2, why: 'Bốn bước: gắn hệ trục, vẽ hình hộp bao ngoài, vẽ các thành phần, tẩy nét phụ và tô đậm.' } },
]
export const KIND_NAMES = { iso: 'vuông góc đều', oblique: 'xiên góc cân' }

export const boardShape = (board) => ({
  size: [SIDE, SIDE, SIDE],
  cuts: board.flatMap((row, y) => row.flatMap((height, x) => (height < SIDE ? [[x, x + 1, y, y + 1, height, SIDE]] : []))),
})

/** Labels of the views that do not match; a different stack with the same three views is right too. */
export function wrongViews(board, target) {
  const [mine, wanted] = [threeViews(boardShape(board)), threeViews(boardShape(target))]
  return VIEWS.filter(({ id }) => !compareDrawing(wanted[id], mine[id]).correct).map(({ label }) => label)
}

export const blockPoints = (failedChecks, answered) => Math.max(30, 70 - 15 * failedChecks) + (answered ? 30 : 0)

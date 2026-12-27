// Block building (Công nghệ 10, Bài 11): read three views, stack cubes on a 3 × 3 board, see the axonometric picture.
import { VIEWS, compareDrawing, threeViews } from '../utils/drawingGeometry'

export const SIDE = 3
export const emptyBoard = () => Array.from({ length: SIDE }, () => Array(SIDE).fill(0))

// `board[y][x]` = height of the stack; y = 0 is the row nearest the viewer. `kind`: axonometric picture shown.
// The question is about an edge as long as the whole board: 3 cubes of 10 mm.
export const BLOCK_MISSIONS = [
  { id: 'bac', name: 'Bậc thềm', kind: 'iso', board: [[1, 1, 1], [2, 2, 2], [3, 3, 3]], ask: { edge: 'chiều rộng', axis: 'y', options: [15, 30, 45] } },
  { id: 'goc', name: 'Góc khán đài', kind: 'oblique', board: [[1, 1, 1], [1, 1, 2], [1, 2, 3]], ask: { edge: 'chiều rộng', axis: 'y', options: [30, 60, 15] } },
  { id: 'cong', name: 'Khối có rãnh', kind: 'oblique', board: [[1, 0, 1], [1, 1, 2], [2, 2, 3]], ask: { edge: 'chiều dài', axis: 'x', options: [15, 30, 60] } },
]
export const KIND_NAMES = { iso: 'vuông góc đều', oblique: 'xiên góc cân' }
export const EDGE_MM = SIDE * 10

export const boardShape = (board) => ({
  size: [SIDE, SIDE, SIDE],
  cuts: board.flatMap((row, y) => row.flatMap((height, x) => (height < SIDE ? [[x, x + 1, y, y + 1, height, SIDE]] : []))),
})

/** Labels of the views that do not match; a different stack with the same three views is right too. */
export function wrongViews(board, target) {
  const [mine, wanted] = [threeViews(boardShape(board)), threeViews(boardShape(target))]
  return VIEWS.filter(({ id }) => !compareDrawing(wanted[id], mine[id]).correct).map(({ label }) => label)
}

/** p = q = r = 1 in isometric; p = r = 1, q = 0.5 in cabinet projection. */
export const drawnLength = (kind, axis) => (kind === 'oblique' && axis === 'y' ? EDGE_MM / 2 : EDGE_MM)

export const blockPoints = (failedChecks, answered) => Math.max(30, 70 - 15 * failedChecks) + (answered ? 30 : 0)

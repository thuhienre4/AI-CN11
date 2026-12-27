// Perspective camera (Công nghệ 10, Bài 12). The picture plane stays vertical, so upright edges stay upright, the
// horizon is at eye height, and each set of level parallel edges of the house runs to its own vanishing point on it.
export const HOUSE = { width: 5, depth: 5, height: 3 }
export const EYE = { min: 0.4, max: 8, step: 0.2 }
export const TURN = { min: 0, max: 45, step: 5 }
const CENTRE = { x: -3.6, z: 10 }
const rad = (degrees) => (degrees * Math.PI) / 180

/** House axes on the ground after turning: `u` along the front, `v` going back. */
const axes = (turn) => ({ u: [Math.cos(rad(turn)), -Math.sin(rad(turn))], v: [Math.sin(rad(turn)), Math.cos(rad(turn))] })

/** Point of the house (u, v from its centre, height h) on the picture, for focal length 1; the horizon is y = 0, y grows upward. */
export function project([u, v, h], { eye, turn }) {
  const { u: along, v: back } = axes(turn)
  const x = CENTRE.x + u * along[0] + v * back[0]
  const z = CENTRE.z + u * along[1] + v * back[1]
  return [x / z, (h - eye) / z]
}

/** x of the vanishing points on the horizon. Facing the front there is only one: the front stays parallel to the picture. */
export const vanishingPoints = ({ turn }) => (turn === 0 ? [0] : [-1 / Math.tan(rad(turn)), Math.tan(rad(turn))])

const inRange = (value, [from, to]) => value >= from && value <= to
export const VIEW_MISSIONS = [
  { id: 'mot', name: 'Một điểm tụ', goal: 'Đặt mặt tranh song song với mặt trước nhà', hint: 'Xoay về 0°, tầm mắt khoảng 1,6 m.', eye: [1.2, 2], turn: [0, 0],
    question: 'Các cạnh nhà vuông góc với mặt tranh vẽ ra thế nào?', options: ['Vẫn song song với nhau', 'Cùng đi về điểm tụ F′', 'Đều thẳng đứng'], answer: 1, why: 'Đây là hình chiếu phối cảnh một điểm tụ. F′ nằm trên đường chân trời.' },
  { id: 'hai', name: 'Hai điểm tụ', goal: 'Đặt mặt tranh không song song với mặt nào của nhà', hint: 'Xoay ít nhất 30°, tầm mắt khoảng 1,6 m.', eye: [1.2, 2], turn: [30, 45],
    question: 'Cạnh nào của nhà vẫn vẽ song song với nhau?', options: ['Các cạnh thẳng đứng', 'Các cạnh theo chiều dài', 'Các cạnh theo chiều rộng'], answer: 0, why: 'Mặt tranh thẳng đứng nên cạnh đứng vẫn song song. Hai hướng còn lại đi về hai điểm tụ F′ và G′.' },
  { id: 'chan-troi', name: 'Đường chân trời', goal: 'Nâng tầm mắt cao hơn mái nhà', hint: 'Kéo tầm mắt lên trên 5 m.', eye: [5, 8], turn: [0, 45],
    question: 'Đường chân trời là chỗ mặt tranh gặp mặt phẳng nào?', options: ['Mặt phẳng tầm mắt', 'Mặt phẳng vật thể', 'Mặt trước ngôi nhà'], answer: 0, why: 'Hình 12.2: mặt phẳng tầm mắt đi qua điểm nhìn, nên nâng mắt thì đường chân trời lên theo.' },
]
// Hình 12.6: sketching the L-shaped bracket with one vanishing point, in the textbook's order
export const SKETCH_STEPS = [
  'Vẽ đường chân trời tt', 'Chọn điểm tụ F′ trên tt', 'Vẽ hình chiếu đứng của vật thể',
  'Nối các điểm của hình chiếu đứng với F′', 'Lấy I′ trên A′F′ để có chiều rộng', 'Tẩy nét phụ, tô đậm cạnh thấy',
]
/** 25 points, 5 less for each step picked out of order, down to 5. */
export const sketchPoints = (misses) => Math.max(5, 25 - 5 * misses)
export const viewReached = (mission, { eye, turn }) => inRange(eye, mission.eye) && inRange(turn, mission.turn)
/** 25 points a mission: 15 for the view (10 with the hint) and 10 for the answer. */
export const viewPoints = (hinted, answered) => (hinted ? 10 : 15) + (answered ? 10 : 0)

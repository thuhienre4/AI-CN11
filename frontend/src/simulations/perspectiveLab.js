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
  { id: 'mot', goal: 'Nhìn thẳng mặt trước nhà', hint: 'Xoay về 0°, mắt ngang tầm người (khoảng 1,6 m).', eye: [1.2, 2], turn: [0, 0],
    question: 'Điểm tụ nằm ở đâu?', options: ['Giữa ngôi nhà', 'Trên đường chân trời', 'Dưới mặt đất'], answer: 1, why: 'Một điểm tụ, luôn nằm trên đường chân trời. Mặt trước giữ nguyên dạng.' },
  { id: 'hai', goal: 'Thấy rõ góc nhà, hai điểm tụ', hint: 'Xoay ít nhất 30°, mắt ngang tầm người.', eye: [1.2, 2], turn: [30, 45],
    question: 'Cạnh nào của nhà vẫn vẽ song song với nhau?', options: ['Các cạnh thẳng đứng', 'Các cạnh theo chiều dài', 'Các cạnh theo chiều rộng'], answer: 0, why: 'Mặt tranh thẳng đứng nên cạnh đứng vẫn song song. Hai hướng còn lại chạy về hai điểm tụ.' },
  { id: 'cao', goal: 'Nhìn từ flycam, thấy mái nhà', hint: 'Đưa mắt cao hơn mái (trên 5 m), xoay ít nhất 30°.', eye: [5, 8], turn: [30, 45],
    question: 'Đường chân trời ở đâu so với nhà?', options: ['Ngang giữa nhà', 'Dưới chân nhà', 'Phía trên mái nhà'], answer: 2, why: 'Mắt cao hơn mái nên đường chân trời ở trên mái và ta thấy mặt mái.' },
  { id: 'thap', goal: 'Nhìn như chú mèo ngồi trước nhà', hint: 'Hạ mắt xuống dưới 0,6 m, xoay về 0°.', eye: [0.4, 0.6], turn: [0, 0],
    question: 'Đường chân trời luôn cao bằng gì?', options: ['Tầm mắt người nhìn', 'Mái nhà', 'Một nửa bức tranh'], answer: 0, why: 'Đường chân trời ngang tầm mắt. Hạ mắt xuống, đường chân trời hạ theo và nhà trông cao lớn hơn.' },
]
export const viewReached = (mission, { eye, turn }) => inRange(eye, mission.eye) && inRange(turn, mission.turn)
/** 25 points a mission: 15 for the view (10 with the hint) and 10 for the answer. */
export const viewPoints = (hinted, answered) => (hinted ? 10 : 15) + (answered ? 10 : 0)

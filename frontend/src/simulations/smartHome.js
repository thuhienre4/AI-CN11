// Technical systems at home (Công nghệ 10 KNTT, Bài 2): name the input and output of a system whose processing part is
// given, then say whether it is open or closed. The six systems are the textbook's own: Hình 2.1, 2.2, 2.5, 2.6 and "Vận dụng".
export const INPUTS = [
  { id: 'power', name: 'Điện năng' }, { id: 'sound', name: 'Âm thanh nhỏ' }, { id: 'detect', name: 'Đầu báo khói, báo nhiệt, nút ấn' },
  { id: 'sun', name: 'Nguồn điện, ánh sáng mặt trời' }, { id: 'air', name: 'Không khí phòng, điện năng' }, { id: 'fruit', name: 'Trái cây, điện năng' },
]
export const OUTPUTS = [
  { id: 'loud', name: 'Âm thanh to' }, { id: 'heat', name: 'Nhiệt năng' }, { id: 'lamp', name: 'Đèn bật hoặc tắt' },
  { id: 'smoothie', name: 'Sinh tố' }, { id: 'alarm', name: 'Chuông, còi, đèn báo' }, { id: 'cool', name: 'Không khí mát' },
]
// `loop`: true closed (feedback), false open, null where the book does not ask
export const HOME_MISSIONS = [
  { id: 'fire', name: 'Cảnh báo cháy', goal: 'Hệ thống cảnh báo cháy', processor: 'Tủ trung tâm báo cháy', input: 'detect', output: 'alarm', loop: null, why: 'Hình 2.2: tín hiệu từ đầu báo hoặc nút ấn vào tủ trung tâm, tủ bật chuông, còi, đèn.' },
  { id: 'light', name: 'Đèn cảm biến', goal: 'Đèn tự bật, tắt theo ánh sáng', processor: 'Bóng điện gắn công tắc cảm ứng ánh sáng', input: 'sun', output: 'lamp', loop: null, why: 'Hình 2.1: ánh sáng mặt trời là tín hiệu điều khiển, nguồn điện nuôi đèn.' },
  { id: 'amp', name: 'Máy tăng âm', goal: 'Máy tăng âm', processor: 'Bộ khuếch đại', input: 'sound', output: 'loud', loop: false, why: 'Hình 2.5: không có tín hiệu phản hồi nên là mạch hở.' },
  { id: 'iron', name: 'Bàn là', goal: 'Bàn là', processor: 'Chuyển đổi điện năng thành nhiệt năng', input: 'power', output: 'heat', loop: true, why: 'Hình 2.6: nhiệt độ bàn là được đưa về làm tín hiệu phản hồi nên là mạch kín.' },
  { id: 'blender', name: 'Máy xay sinh tố', goal: 'Máy xay sinh tố', processor: 'Động cơ quay lưỡi dao', input: 'fruit', output: 'smoothie', loop: false, why: 'Máy không tự kiểm tra độ mịn để chỉnh lại: mạch hở.' },
  { id: 'aircon', name: 'Máy điều hoà', goal: 'Máy điều hoà nhiệt độ', processor: 'Máy điều hoà', input: 'air', output: 'cool', loop: true, why: 'Nhiệt độ phòng được đo lại liên tục để chỉnh máy: mạch kín.' },
]

export function checkHome(mission, choice) {
  const parts = { input: choice.input === mission.input, output: choice.output === mission.output }
  if (mission.loop !== null) parts.loop = choice.loop === mission.loop
  const values = Object.values(parts)
  return { parts, right: values.filter(Boolean).length, total: values.length, correct: values.every(Boolean) }
}

export const homePoints = (results) =>
  Math.round((100 * results.reduce((sum, item) => sum + item.right, 0)) / Math.max(1, results.reduce((sum, item) => sum + item.total, 0)))

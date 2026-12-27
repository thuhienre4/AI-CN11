// The smart house (Công nghệ 10, Bài 2): build input → processor → output, then say whether the system has feedback.
export const INPUTS = [
  { id: 'smoke', name: 'Cảm biến khói' }, { id: 'heat', name: 'Cảm biến nhiệt độ' }, { id: 'level', name: 'Cảm biến mức nước' },
  { id: 'motion', name: 'Cảm biến chuyển động' }, { id: 'timer', name: 'Nút hẹn giờ' },
]
export const OUTPUTS = [
  { id: 'bell', name: 'Chuông' }, { id: 'aircon', name: 'Điều hòa' }, { id: 'pump', name: 'Máy bơm' }, { id: 'lamp', name: 'Đèn' }, { id: 'fan', name: 'Quạt' },
]
// `loop`: true closed (feedback), false open, null not asked
export const HOME_MISSIONS = [
  { id: 'fire', name: 'Báo cháy', goal: 'Có khói thì báo động', input: 'smoke', output: 'bell', loop: null, why: 'Khói là đầu vào, tiếng chuông là đầu ra.' },
  { id: 'cool', name: 'Phòng mát', goal: 'Giữ phòng luôn 26 °C', input: 'heat', output: 'aircon', loop: true, why: 'Nhiệt độ phòng được đo lại liên tục để chỉnh máy: có phản hồi, mạch kín.' },
  { id: 'tank', name: 'Bể nước', goal: 'Giữ bể luôn đầy', input: 'level', output: 'pump', loop: true, why: 'Mức nước được đo lại để bật, tắt bơm: có phản hồi, mạch kín.' },
  { id: 'hall', name: 'Hành lang', goal: 'Có người đi qua thì đèn sáng 1 phút', input: 'motion', output: 'lamp', loop: false, why: 'Đèn sáng đủ 1 phút rồi tắt, không ai đo lại kết quả: mạch hở.' },
  { id: 'sleep', name: 'Giờ ngủ', goal: 'Quạt chạy 30 phút rồi tắt', input: 'timer', output: 'fan', loop: false, why: 'Hết giờ là tắt, dù phòng còn nóng: không có phản hồi, mạch hở.' },
]

export function checkHome(mission, choice) {
  const parts = { input: choice.input === mission.input, output: choice.output === mission.output }
  if (mission.loop !== null) parts.loop = choice.loop === mission.loop
  const values = Object.values(parts)
  return { parts, right: values.filter(Boolean).length, total: values.length, correct: values.every(Boolean) }
}

export const homePoints = (results) =>
  Math.round((100 * results.reduce((sum, item) => sum + item.right, 0)) / Math.max(1, results.reduce((sum, item) => sum + item.total, 0)))

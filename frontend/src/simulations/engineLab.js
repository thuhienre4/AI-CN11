// Four-stroke engine lab (Công nghệ 11, Bài 18): what the piston and the two valves do in each stroke.
export const STROKES = [
  { id: 'intake', name: 'Kì 1: Nạp', piston: 'down', intake: true, exhaust: false, gas: '#93c5fd', why: 'Pít tông đi xuống làm áp suất trong xi lanh giảm, xu páp nạp mở nên hòa khí bị hút vào.',
    ask: { text: 'Ở kì nạp, động cơ Diesel hút gì vào xi lanh?', options: ['Hòa khí xăng và không khí', 'Chỉ không khí', 'Dầu Diesel lỏng'], answer: 1, why: 'Dầu Diesel chỉ được phun vào ở cuối kì nén.' } },
  { id: 'compression', name: 'Kì 2: Nén', piston: 'up', intake: false, exhaust: false, gas: '#fdba74', why: 'Hai xu páp đóng kín, pít tông đi lên ép khí lại: áp suất và nhiệt độ tăng cao.',
    ask: { text: 'Cuối kì nén của động cơ xăng xảy ra việc gì?', options: ['Bu gi bật tia lửa điện', 'Xu páp thải mở', 'Bơm nước làm mát dừng'], answer: 0, why: 'Tia lửa đốt cháy hòa khí đã nén.' } },
  { id: 'power', name: 'Kì 3: Cháy – giãn nở', piston: 'down', intake: false, exhaust: false, gas: '#f87171', why: 'Khí cháy giãn nở đẩy pít tông đi xuống. Hai xu páp phải đóng để không mất áp suất. Đây là kì duy nhất sinh công.',
    ask: { text: 'Trong một chu trình 4 kì, trục khuỷu quay mấy vòng?', options: ['1 vòng', '2 vòng', '4 vòng'], answer: 1, why: 'Mỗi kì nửa vòng, bốn kì là hai vòng.' } },
  { id: 'exhaust', name: 'Kì 4: Thải', piston: 'up', intake: false, exhaust: true, gas: '#cbd5e1', why: 'Xu páp thải mở, pít tông đi lên đẩy khí cháy ra ngoài.',
    ask: { text: 'D = 80 mm, R = 45 mm. Thể tích công tác của một xi lanh khoảng bao nhiêu?', options: ['226 cm³', '452 cm³', '904 cm³'], answer: 1, why: 'S = 2R = 9 cm; Vct = 3,14 × 8² × 9 / 4 ≈ 452 cm³.' } },
]

/** Names of the settings that do not fit the stroke. `setup`: { piston, intake, exhaust }. */
export const engineFaults = (stroke, setup) => [
  setup.piston !== stroke.piston && 'chiều đi của pít tông',
  setup.intake !== stroke.intake && 'xu páp nạp',
  setup.exhaust !== stroke.exhaust && 'xu páp thải',
].filter(Boolean)

/** 25 points a stroke: 20 for the settings, less 5 for each miss, and 5 for the question. */
export const strokePoints = (misses, right) => Math.max(5, 20 - 5 * misses) + (right ? 5 : 0)

const CRANK = 45
const ROD = 130
/** Distance of the piston pin from the crank centre at a crank angle (degrees, 0 = top dead centre). */
export const pinHeight = (angle) => {
  const rad = (angle * Math.PI) / 180
  return CRANK * Math.cos(rad) + Math.sqrt(ROD ** 2 - (CRANK * Math.sin(rad)) ** 2)
}
export const crankPin = (angle) => [CRANK * Math.sin((angle * Math.PI) / 180), CRANK * Math.cos((angle * Math.PI) / 180)]

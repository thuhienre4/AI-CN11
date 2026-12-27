// The bookshelf test (Công nghệ 10, Chương III): choose, test, improve. Each span between two supports is treated
// as a simply supported beam under an even load. Material figures and prices are rounded for teaching.
const LENGTH = 1.2 // m
const DEPTH = 0.25
const GRAVITY = 9.81

export const MATERIALS = [
  { id: 'mdf', name: 'Gỗ MDF', stiffness: 2.5e9, strength: 5e6, price: 8000, colour: '#c8a878' },
  { id: 'plywood', name: 'Gỗ dán', stiffness: 7e9, strength: 10e6, price: 12000, colour: '#d9b27c' },
  { id: 'pine', name: 'Gỗ thông', stiffness: 9e9, strength: 8e6, price: 14000, colour: '#e6c48f' },
]
export const THICKNESSES = [9, 12, 15, 18, 25] // mm
export const SUPPORTS = [2, 3, 4]
const SUPPORT_PRICE = 12000

export const SHELF_MISSIONS = [
  { id: 'truyen', name: 'Kệ truyện', load: 20, budget: 75000 },
  { id: 'giao-khoa', name: 'Kệ sách giáo khoa', load: 40, budget: 80000 },
  { id: 'tu-dien', name: 'Kệ từ điển', load: 70, budget: 85000 },
]

export function testShelf({ material, thickness, supports }, mission) {
  const wood = MATERIALS.find((item) => item.id === material)
  const t = thickness / 1000
  const span = LENGTH / (supports - 1)
  const load = (mission.load * GRAVITY) / LENGTH
  const stress = (load * span ** 2) / 8 / ((DEPTH * t ** 2) / 6)
  const sag = ((5 * load * span ** 4) / (384 * wood.stiffness * ((DEPTH * t ** 3) / 12))) * 1000
  const sagLimit = (span * 1000) / 200
  const cost = Math.round((LENGTH * DEPTH * thickness * wood.price) / 1000) * 1000 + supports * SUPPORT_PRICE
  const checks = { strong: stress <= wood.strength, stiff: sag <= sagLimit, cheap: cost <= mission.budget }
  return { stressPart: stress / wood.strength, sag, sagLimit, cost, checks, passed: Object.values(checks).every(Boolean) }
}

export const shelfAdvice = ({ checks }) => {
  if (!checks.strong) return 'Kệ gãy: tăng độ dày hoặc thêm thanh đỡ.'
  if (!checks.stiff) return 'Kệ võng: thêm thanh đỡ để nhịp ngắn lại, hoặc dùng ván dày hơn.'
  if (!checks.cheap) return 'Quá tiền: thử vật liệu rẻ hơn hoặc ván mỏng hơn.'
  return 'Đạt cả ba tiêu chí.'
}

/** Passing on the first test earns 100; every failed test before it costs 20, down to 40. */
export const missionPoints = (tests) => Math.max(40, 100 - 20 * (tests - 1))

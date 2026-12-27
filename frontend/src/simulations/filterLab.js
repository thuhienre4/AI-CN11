// The water filter (Công nghệ 10 KNTT, Bài 22 project, following the design process of Bài 18): choose layers from top to
// bottom, test the prototype against the textbook's limits (Bảng 22.2 and 22.3), adjust, test again.
// How much each layer removes and its price are rounded teaching figures, not measurements.
export const MATERIALS = [
  { id: 'cotton', name: 'Bông', keeps: { dirt: 0.5 }, drag: 0.02, bears: 500, price: 5, colour: '#f1f5f9' },
  { id: 'gravel', name: 'Sỏi', keeps: { dirt: 0.7 }, drag: 0.005, bears: 1000, price: 5, colour: '#94a3b8' },
  { id: 'sand', name: 'Cát vàng', keeps: { dirt: 0.25 }, drag: 0.03, bears: 120, price: 10, colour: '#eab308' },
  { id: 'quartz', name: 'Cát thạch anh', keeps: { dirt: 0.12 }, drag: 0.05, bears: 40, price: 20, colour: '#fde68a' },
  { id: 'manganese', name: 'Cát mangan', keeps: { dirt: 0.8, iron: 0.1 }, drag: 0.03, bears: 40, price: 30, colour: '#57534e' },
  { id: 'carbon', name: 'Than hoạt tính', keeps: { dirt: 0.9, tint: 0.15 }, drag: 0.04, bears: 20, price: 40, colour: '#1c1917' },
]
export const MAX_LAYERS = 5
// Bảng 22.2 (nước sinh hoạt) and the 5 l/giờ of Bảng 22.3
export const LIMITS = { dirt: 5, tint: 15, iron: 0.5, flow: 5 }

export const FILTER_MISSIONS = [
  { id: 'suoi', name: 'Nước suối', water: { dirt: 60, tint: 10, iron: 0.1 }, budget: 35,
    ask: { text: 'Thử nghiệm chưa đạt yêu cầu thì làm gì tiếp?', options: ['Lập hồ sơ kĩ thuật luôn', 'Bỏ bớt yêu cầu', 'Điều chỉnh thiết kế rồi kiểm chứng lại'], answer: 2, why: 'Hình 18.2: kiểm chứng chưa đạt thì điều chỉnh thiết kế, lặp lại tới khi đạt.' } },
  { id: 'ho', name: 'Nước ao, hồ', water: { dirt: 200, tint: 60, iron: 0.3 }, budget: 80,
    ask: { text: 'Hai bình lọc cùng đạt yêu cầu. Nên chọn bình nào?', options: ['Bình nhiều lớp hơn', 'Bình có chi phí thấp hơn', 'Bình to hơn'], answer: 1, why: 'Nguyên tắc tối thiểu tài chính (Bài 20): cùng đáp ứng yêu cầu thì chọn chi phí thấp nhất.' } },
  { id: 'gieng', name: 'Nước giếng khoan', water: { dirt: 80, tint: 30, iron: 4 }, budget: 105,
    ask: { text: 'Kiểm chứng đạt rồi, bước cuối của quy trình thiết kế là gì?', options: ['Lập hồ sơ kĩ thuật', 'Xác định yêu cầu', 'Tìm hiểu tổng quan'], answer: 0, why: 'Hồ sơ kĩ thuật ghi hình dạng, kết cấu, thông số và cách chế tạo (Bài 18).' } },
]

/** Runs the water through the layers from top to bottom. A layer that meets water too dirty for it clogs and slows the flow. */
export function testFilter(layers, mission) {
  const water = { ...mission.water }
  let drag = 0
  let clogged = null
  layers.forEach((id) => {
    const layer = MATERIALS.find((item) => item.id === id)
    const load = Math.max(1, water.dirt / layer.bears)
    if (load > 1.5 && !clogged) clogged = layer.name
    drag += layer.drag * load
    Object.entries(layer.keeps).forEach(([part, left]) => { water[part] *= left })
  })
  const flow = drag ? 1 / drag : 0
  const cost = filterCost(layers)
  const checks = { dirt: water.dirt <= LIMITS.dirt, tint: water.tint <= LIMITS.tint, iron: water.iron <= LIMITS.iron, flow: flow >= LIMITS.flow, cost: cost <= mission.budget }
  return { water, flow, cost, clogged, checks, passed: Object.values(checks).every(Boolean) }
}

export const filterCost = (layers) => layers.reduce((sum, id) => sum + MATERIALS.find((item) => item.id === id).price, 0)

export function filterAdvice({ checks, clogged }) {
  if (!checks.flow) return clogged ? `${clogged} bị tắc vì nước vào còn quá đục. Đặt lớp hạt to ở trên, hạt mịn ở dưới.` : 'Nước chảy chậm: bỏ bớt lớp không cần.'
  if (!checks.dirt) return 'Nước còn đục: thêm lớp cát mịn hơn.'
  if (!checks.iron) return 'Còn nhiều sắt: cần cát mangan.'
  if (!checks.tint) return 'Nước còn màu: cần than hoạt tính.'
  if (!checks.cost) return 'Quá tiền: bỏ lớp không cần thiết.'
  return 'Đạt mọi yêu cầu.'
}

/** 80 points for passing on the first test, 15 less for each failed one down to 35; 20 for the question. */
export const filterPoints = (tests, answered) => Math.max(35, 80 - 15 * (tests - 1)) + (answered ? 20 : 0)

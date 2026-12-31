// Gearbox lab (Công nghệ 11, Bài 22): choose the gear that gives enough pull at a sound engine speed.
export const GEARS = [3.5, 2, 1.4, 1, 0.8]
export const CAR = { torque: 150, final: 4, wheel: 0.3, mass: 1200, minSpeed: 1200, maxSpeed: 5500 }

// slope in %, speed in km/h, boost: extra acceleration wanted (m/s²)
export const DRIVES = [
  { id: 'hill', name: 'Khởi hành lên dốc 20%', slope: 20, speed: 10, boost: 0, ask: { text: 'Tỉ số truyền chung ở số 1 (3,5 × 4) làm mô men thay đổi thế nào?', options: ['Tăng 14 lần', 'Giảm 14 lần', 'Tăng 7,5 lần'], answer: 0, why: 'Tỉ số truyền chung bằng tích các tỉ số truyền: 3,5 × 4 = 14.' } },
  { id: 'city', name: 'Đường phố bằng phẳng, 40 km/h', slope: 0, speed: 40, boost: 0, ask: { text: 'Vì sao đường phẳng không nên chạy mãi ở số 1?', options: ['Bánh xe không quay được', 'Động cơ quay quá nhanh, tốn nhiên liệu', 'Phanh không hoạt động'], answer: 1, why: 'Số thấp khiến động cơ phải quay nhanh dù xe đi chậm.' } },
  { id: 'highway', name: 'Đường cao tốc, 90 km/h', slope: 0, speed: 90, boost: 0, ask: { text: 'Số 5 có tỉ số truyền 0,8. So với trục vào, trục ra quay', options: ['nhanh hơn', 'chậm hơn', 'bằng nhau'], answer: 0, why: 'i nhỏ hơn 1 thì trục ra quay nhanh hơn, mô men nhỏ hơn.' } },
  { id: 'overtake', name: 'Tăng tốc lên dốc 6%, 60 km/h', slope: 6, speed: 60, boost: 1.2, ask: { text: 'Trước khi chuyển số trên xe số sàn phải làm gì?', options: ['Đạp bàn đạp li hợp', 'Kéo phanh tay', 'Tắt máy'], answer: 0, why: 'Li hợp ngắt mô men từ động cơ để bánh răng vào khớp êm.' } },
]

export const pullOf = (gear) => (CAR.torque * GEARS[gear - 1] * CAR.final) / CAR.wheel
export const engineSpeed = (gear, speed) => Math.round(((speed / 3.6) / (2 * Math.PI * CAR.wheel)) * 60 * GEARS[gear - 1] * CAR.final)
export const needOf = ({ slope, speed, boost }) => {
  const angle = Math.atan(slope / 100)
  const v = speed / 3.6
  return CAR.mass * 9.8 * Math.sin(angle) + 0.015 * CAR.mass * 9.8 + 0.4 * v * v + CAR.mass * boost
}

/** 'weak' | 'stall' | 'race' | 'waste' | 'good'. Good is the highest gear that pulls and keeps the engine turning well. */
export function judgeGear(gear, drive) {
  const speed = engineSpeed(gear, drive.speed)
  if (speed > CAR.maxSpeed) return 'race'
  if (speed < CAR.minSpeed) return 'stall'
  if (pullOf(gear) < needOf(drive)) return 'weak'
  return gear === bestGear(drive) ? 'good' : 'waste'
}
export const bestGear = (drive) => {
  const fits = GEARS.map((_, index) => index + 1).filter((gear) => {
    const speed = engineSpeed(gear, drive.speed)
    return speed <= CAR.maxSpeed && speed >= CAR.minSpeed && pullOf(gear) >= needOf(drive)
  })
  return Math.max(...fits)
}
export const gearPoints = (misses, right) => Math.max(5, 20 - 5 * misses) + (right ? 5 : 0)

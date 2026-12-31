// Turning lab (Công nghệ 11, Bài 8 and 9): safety, the order of operations and the cutting conditions of a shaft.
export const SAFETY = [
  { id: 'goggles', text: 'Đeo kính bảo hộ', right: true },
  { id: 'hair', text: 'Cài gọn tay áo, buộc tóc', right: true },
  { id: 'key', text: 'Rút chìa vặn khỏi mâm cặp', right: true },
  { id: 'clamp', text: 'Kiểm tra phôi đã kẹp chặt', right: true },
  { id: 'gloves', text: 'Đeo găng tay len', right: false },
  { id: 'hand', text: 'Giữ phôi bằng tay cho khỏi rung', right: false },
]
export const OPERATIONS = [
  { id: 'face', name: 'Tiện mặt đầu', why: 'Tạo chuẩn để đo chiều dài và chống tâm.' },
  { id: 'rough', name: 'Tiện thô Ø30', why: 'Lấy nhanh phần lớn lượng dư.' },
  { id: 'finish', name: 'Tiện tinh Ø30', why: 'Đạt kích thước và độ nhẵn.' },
  { id: 'step', name: 'Tiện bậc Ø20', why: 'Bậc nhỏ làm sau khi thân trục đã đúng kích thước.' },
  { id: 'chamfer', name: 'Vát mép', why: 'Bỏ cạnh sắc trước khi cắt rời.' },
  { id: 'cut', name: 'Cắt đứt', why: 'Cắt rời sau cùng, trước đó phôi còn chỗ kẹp.' },
]
export const SPEEDS = [200, 560, 1000, 2000]
export const TARGET = 30
export const BLANK = 34
export const TOLERANCE = 0.05
export const MAX_DEPTH = 1.5
export const SPEED_RANGE = [80, 120]

/** Cutting speed in m/min: v = πDn/1000. */
export const cuttingSpeed = (diameter, speed) => (Math.PI * diameter * speed) / 1000

export const safetyRight = (ticked) => SAFETY.every((item) => ticked.includes(item.id) === item.right)

/** One pass: the diameter falls by twice the depth of cut. */
export function turnPass(diameter, depth, speed) {
  const v = cuttingSpeed(diameter, speed)
  if (v > SPEED_RANGE[1]) return { diameter, state: 'fast', v }
  if (v < SPEED_RANGE[0]) return { diameter, state: 'slow', v }
  if (depth > MAX_DEPTH) return { diameter, state: 'deep', v }
  const next = Math.round((diameter - 2 * depth) * 100) / 100
  if (next < TARGET - TOLERANCE) return { diameter: next, state: 'scrap', v }
  return { diameter: next, state: next <= TARGET + TOLERANCE ? 'done' : 'more', v }
}
export const missPoints = (full, misses) => Math.max(Math.round(full / 4), full - 5 * misses)

// Floor plan (Công nghệ 10 KNTT, Bài 15): put the door and window symbols of Bảng 15.1 into a plan, then read it.
// Rooms are rectangles [x, y, width, depth] in mm between wall axes; y grows downward and the street is at the bottom.
const OUT = 'out'
export const OPENINGS = [{ id: 'door', name: 'Cửa đi một cánh' }, { id: 'double', name: 'Cửa đi hai cánh' }, { id: 'window', name: 'Cửa sổ' }]

// `entry`: room of the main door; `lit`: rooms with a window; `open`: rooms with no wall between them
export const PLAN_MISSIONS = [
  { id: 'hai-tang', name: 'Tầng 1 nhà hai tầng (Hình 15.3)', entry: 'hanh', lit: ['khach', 'bep', 'vs'], open: [['hanh', 'thang']],
    rooms: [
      { id: 'vs', name: 'Vệ sinh', rect: [0, 0, 2200, 3000] }, { id: 'bep', name: 'Bếp ăn', rect: [2200, 0, 4800, 3000] },
      { id: 'hanh', name: 'Hành lang', rect: [0, 3000, 2200, 4400] }, { id: 'thang', name: 'Cầu thang', rect: [2200, 3000, 4800, 2200] },
      { id: 'khach', name: 'Phòng khách', rect: [2200, 5200, 4800, 4200] },
    ],
    area: { room: 'bep', options: ['7,8 m²', '14,4 m²', '144 m²'], answer: 1 },
    ask: { text: 'Mặt bằng là hình cắt bằng. Mặt phẳng cắt nằm ngang đi qua đâu?', options: ['Cửa sổ, cách sàn khoảng 1,5 m', 'Mái nhà', 'Nền nhà'], answer: 0, why: 'Cắt qua cửa sổ nên thấy được tường, vách, cửa đi, cửa sổ, cầu thang và đồ đạc.' } },
  { id: 'mot-tang', name: 'Nhà một tầng 90 m² (Vận dụng)', entry: 'chung', lit: ['ngu1', 'vs1', 'ngu2', 'chung', 'bep', 'vs2'], open: [],
    rooms: [
      { id: 'ngu1', name: 'Phòng ngủ 1', rect: [0, 0, 4000, 3600] }, { id: 'vs1', name: 'Vệ sinh 1', rect: [4000, 0, 2000, 3600] },
      { id: 'ngu2', name: 'Phòng ngủ 2', rect: [6000, 0, 4000, 3600] }, { id: 'chung', name: 'Sinh hoạt chung', rect: [0, 3600, 7400, 5400] },
      { id: 'bep', name: 'Bếp ăn', rect: [7400, 3600, 2600, 3000] }, { id: 'vs2', name: 'Vệ sinh 2', rect: [7400, 6600, 2600, 2400] },
    ],
    area: { room: 'bep', options: ['5,6 m²', '78 m²', '7,8 m²'], answer: 2 },
    ask: { text: 'Lập bản vẽ mặt bằng thì vẽ gì trước tiên?', options: ['Kích thước', 'Hệ thống trục của tường, cột', 'Cửa sổ và đồ đạc'], answer: 1, why: 'Hình 15.5: trục, rồi đường bao tường và vách, rồi cầu thang, cửa sổ, thiết bị, cuối cùng ghi kích thước.' } },
]

export const areaOf = ({ rect: [, , width, depth] }) => (width * depth) / 1e6

/** Every stretch of wall that can take one door or window: { id, rooms: [a, b], x, y, vertical }, x/y at its middle. */
export function wallSlots(rooms, open = []) {
  const slots = []
  const add = (a, b, from, to, at, vertical) => {
    if (to - from < 1200 || open.some((pair) => pair.includes(a) && pair.includes(b))) return
    const middle = (from + to) / 2
    slots.push({ id: `${a}-${b}-${vertical ? 'v' : 'h'}${at}-${middle}`, rooms: [a, b], x: vertical ? at : middle, y: vertical ? middle : at, vertical, length: to - from })
  }
  rooms.forEach(({ id, rect: [x, y, w, d] }) => {
    const sides = [[x, y, y + d, true, -1], [x + w, y, y + d, true, 1], [y, x, x + w, false, -1], [y + d, x, x + w, false, 1]]
    sides.forEach(([at, from, to, vertical, way]) => {
      let cursor = from
      const touching = rooms.map((other) => {
        const [ox, oy, ow, od] = other.rect
        const facing = vertical ? (way > 0 ? ox : ox + ow) : (way > 0 ? oy : oy + od)
        const [start, end] = vertical ? [oy, oy + od] : [ox, ox + ow]
        return { id: other.id, start: Math.max(from, start), end: Math.min(to, end), touches: other.id !== id && facing === at }
      }).filter((other) => other.touches && other.end > other.start).sort((a, b) => a.start - b.start)
      touching.forEach((other) => {
        add(id, OUT, cursor, other.start, at, vertical)
        if (way > 0) add(id, other.id, other.start, other.end, at, vertical) // a shared wall is listed once
        cursor = other.end
      })
      add(id, OUT, cursor, to, at, vertical)
    })
  })
  return slots
}

const isDoor = (kind) => kind === 'door' || kind === 'double'
/** Rooms a person can walk to from the street. */
export function reachable(slots, placed, open = []) {
  const seen = new Set([OUT])
  const queue = [OUT]
  const ways = [...slots.filter(({ id }) => isDoor(placed[id])).map(({ rooms }) => rooms), ...open]
  while (queue.length) {
    const here = queue.shift()
    ways.forEach(([a, b]) => {
      if (a !== here && b !== here) return
      const next = a === here ? b : a
      if (seen.has(next)) return
      seen.add(next)
      queue.push(next)
    })
  }
  return seen
}

const isOuter = (slot) => slot.rooms.includes(OUT)
const RULES = {
  main: { text: ({ rooms, entry }) => `Một cửa chính hai cánh, mở vào ${rooms.find(({ id }) => id === entry).name.toLowerCase()}`, test: ({ entry, slots, placed }) => { const doors = slots.filter((slot) => isOuter(slot) && isDoor(placed[slot.id])); return doors.length === 1 && placed[doors[0].id] === 'double' && doors[0].rooms.includes(entry) } },
  reach: { text: () => 'Vào được mọi phòng', test: ({ rooms, slots, placed, open }) => { const seen = reachable(slots, placed, open); return rooms.every(({ id }) => seen.has(id)) } },
  single: { text: () => 'Cửa giữa các phòng là loại một cánh', test: ({ slots, placed }) => slots.every((slot) => isOuter(slot) || !placed[slot.id] || placed[slot.id] === 'door') },
  light: { text: ({ rooms, lit }) => (lit.length === rooms.length ? 'Phòng nào cũng có cửa sổ ra ngoài' : `Có cửa sổ ra ngoài: ${lit.map((id) => rooms.find((room) => room.id === id).name.toLowerCase()).join(', ')}`), test: ({ lit, slots, placed }) => lit.every((id) => slots.some((slot) => isOuter(slot) && slot.rooms.includes(id) && placed[slot.id] === 'window')) },
}
export const ruleTexts = (mission) => Object.entries(RULES).map(([id, { text }]) => ({ id, text: text(mission) }))

/** { main: true, reach: false, … } for this house. */
export function checkPlan(mission, placed) {
  const slots = wallSlots(mission.rooms, mission.open)
  return Object.fromEntries(Object.entries(RULES).map(([id, { test }]) => [id, test({ ...mission, slots, placed })]))
}

/** 60 for the plan, 10 less for each failed check down to 20; 20 for each of the two questions. */
export const planPoints = (failedChecks, rightAnswers) => Math.max(20, 60 - 10 * failedChecks) + 20 * rightAnswers

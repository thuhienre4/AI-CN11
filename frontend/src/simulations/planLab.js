// Floor plan (Công nghệ 10, Bài 15): put doors and windows into the walls of a small house, then read a room's area.
// Rooms are rectangles [x, y, width, depth] in mm between wall axes; y grows downward and the street is at the bottom.
const OUT = 'out'
export const OPENINGS = [{ id: 'door', name: 'Cửa đi' }, { id: 'window', name: 'Cửa sổ' }]

const LIVING = { id: 'khach', name: 'Phòng khách', rect: [0, 3000, 4800, 4200] }
const KITCHEN = { id: 'bep', name: 'Bếp', rect: [0, 0, 4800, 3000] }
export const PLAN_MISSIONS = [
  { id: 'nho', name: 'Nhà hai phòng', rules: ['reach', 'main', 'light', 'outer'],
    rooms: [{ id: 'khach', name: 'Phòng khách', rect: [0, 0, 4200, 4200] }, { id: 'ngu', name: 'Phòng ngủ', rect: [4200, 0, 3000, 4200] }],
    ask: { room: 'ngu', options: ['7,2 m²', '12,6 m²', '126 m²'], answer: 1 } },
  { id: 'vua', name: 'Nhà có bếp và vệ sinh', rules: ['reach', 'main', 'light', 'outer', 'clean'],
    rooms: [LIVING, KITCHEN, { id: 'ngu', name: 'Phòng ngủ', rect: [4800, 2400, 3600, 4800] }, { id: 'vs', name: 'Vệ sinh', rect: [4800, 0, 3600, 2400] }],
    ask: { room: 'bep', options: ['14,4 m²', '15,6 m²', '7,8 m²'], answer: 0 } },
  { id: 'lon', name: 'Nhà có phòng làm việc', rules: ['reach', 'main', 'light', 'outer', 'quiet'],
    rooms: [LIVING, KITCHEN, { id: 'ngu', name: 'Phòng ngủ', rect: [4800, 3000, 4200, 4200] }, { id: 'viec', name: 'Làm việc', rect: [4800, 0, 2700, 3000] }, { id: 'vs', name: 'Vệ sinh', rect: [7500, 0, 1500, 3000] }],
    ask: { room: 'viec', options: ['5,7 m²', '81 m²', '8,1 m²'], answer: 2 } },
]

export const areaOf = ({ rect: [, , width, depth] }) => (width * depth) / 1e6

/** Every stretch of wall that can take one door or window: { id, rooms: [a, b], x, y, vertical }, x/y at its middle. */
export function wallSlots(rooms) {
  const slots = []
  const add = (a, b, from, to, at, vertical) => {
    if (to - from < 1200) return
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

/** Rooms a person can walk to from the street, without entering the rooms in `closed`. */
export function reachable(slots, placed, closed = []) {
  const seen = new Set([OUT])
  const queue = [OUT]
  while (queue.length) {
    const here = queue.shift()
    slots.forEach(({ id, rooms: [a, b] }) => {
      if (placed[id] !== 'door' || (a !== here && b !== here)) return
      const next = a === here ? b : a
      if (seen.has(next) || closed.includes(next)) return
      seen.add(next)
      queue.push(next)
    })
  }
  return seen
}

const isOuter = (slot) => slot.rooms.includes(OUT)
const RULES = {
  reach: { text: 'Vào được mọi phòng', test: ({ rooms, slots, placed }) => { const seen = reachable(slots, placed); return rooms.every(({ id }) => seen.has(id)) } },
  main: { text: 'Một cửa chính, mở vào phòng khách', test: ({ slots, placed }) => { const doors = slots.filter((slot) => isOuter(slot) && placed[slot.id] === 'door'); return doors.length === 1 && doors[0].rooms.includes('khach') } },
  light: { text: 'Phòng nào cũng có cửa sổ', test: ({ rooms, slots, placed }) => rooms.every(({ id }) => slots.some((slot) => isOuter(slot) && slot.rooms.includes(id) && placed[slot.id] === 'window')) },
  outer: { text: 'Cửa sổ chỉ ở tường ngoài', test: ({ slots, placed }) => slots.every((slot) => placed[slot.id] !== 'window' || isOuter(slot)) },
  clean: { text: 'Vệ sinh không mở thẳng ra bếp', test: ({ slots, placed }) => !slots.some((slot) => placed[slot.id] === 'door' && slot.rooms.includes('vs') && slot.rooms.includes('bep')) },
  quiet: { text: 'Tới phòng làm việc không qua phòng ngủ, vệ sinh', test: ({ slots, placed }) => reachable(slots, placed, ['ngu', 'vs']).has('viec') },
}
export const ruleTexts = (mission) => mission.rules.map((id) => ({ id, text: RULES[id].text }))

/** { reach: true, light: false, … } for the rules of this house. */
export function checkPlan(mission, placed) {
  const slots = wallSlots(mission.rooms)
  return Object.fromEntries(mission.rules.map((id) => [id, RULES[id].test({ rooms: mission.rooms, slots, placed })]))
}

export const planPoints = (failedChecks, answered) => Math.max(30, 70 - 10 * failedChecks) + (answered ? 30 : 0)

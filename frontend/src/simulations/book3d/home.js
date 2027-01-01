import { THREE, ball, box, cable, flatLeaf, grains, group, leaf, limb, many, put, ring, sign, slab, steam, step, tube, turned } from './kit'

export const table = (kit, y = 0) => group(box(13, 0.16, 5, kit.surface('planks', [3, 1.5]), [0, y - 0.08, 0], 0.03))

// ---------------------------------------------------------------------------------------------- House, cut open at the front
export function house(kit, { done, built }) {
  const has = (id) => done.includes(id) || (built && ['base', 'frame', 'wall', 'floor', 'roof', 'door', 'pipe'].includes(id))
  const concrete = kit.surface('concrete', [2, 1]), painted = has('paint')
  const all = group(box(14, 0.3, 9, kit.surface('grass', [7, 5]), [0, -0.15, 0]))
  all.add(many(900, new THREE.ConeGeometry(0.012, 0.13, 3), kit.plain('#6c9440', { roughness: 0.9 }), (_, next) => {
    const x = (next() - 0.5) * 9, z = (next() - 0.5) * 6
    const inside = Math.abs(x) < 2.05 && Math.abs(z) < 1.45
    return [[x, inside ? -0.4 : 0.05, z], [(next() - 0.5) * 0.5, 0, (next() - 0.5) * 0.5], 0.6 + next() * 0.8]
  }))
  if (!has('base')) {
    all.add(box(3.9, 0.02, 2.7, kit.surface('soil', [3, 2]), [0, 0.01, 0]))
    ;[[-1.9, -1.3], [1.9, -1.3], [-1.9, 1.3], [1.9, 1.3]].forEach(([x, z]) => all.add(tube(0.03, 0.03, 0.5, kit.surface('wood'), [x, 0.25, z])))
    all.add(cable([[-1.9, 0.4, 1.3], [0, 0.39, 1.3], [1.9, 0.4, 1.3]], 0.008, kit.plain('#dc2626')), cable([[-1.9, 0.4, -1.3], [0, 0.39, -1.3], [1.9, 0.4, -1.3]], 0.008, kit.plain('#dc2626')))
    return all
  }
  all.add(step('base', group(box(3.8, 0.24, 2.6, concrete, [0, 0.12, 0], 0.02), box(4.05, 0.1, 2.85, concrete, [0, 0.05, 0], 0.02)), 0.5))
  if (has('frame')) {
    const frame = group()
    ;[-1.75, 0, 1.75].forEach((x) => [-1.15, 1.15].forEach((z) => { if (x || z < 0) frame.add(box(0.17, 1.9, 0.17, concrete, [x, 1.19, z], 0.01)) }))
    ;[-1.15, 1.15].forEach((z) => frame.add(box(3.67, 0.17, 0.17, concrete, [0, 2.2, z], 0.01)))
    ;[-1.75, 1.75].forEach((x) => frame.add(box(0.17, 0.17, 2.3, concrete, [x, 2.2, 0], 0.01)))
    if (!has('roof')) [-1.75, 0, 1.75].forEach((x) => [0.05, -0.05].forEach((shift) => frame.add(tube(0.012, 0.012, 0.3, kit.metal('#8a5a3c', 0.7), [x + shift, 2.42, -1.15]))))
    all.add(step('frame', frame, 1))
  }
  if (has('wall')) {
    // The back wall leaves room for a door and a window; the front stays open so the inside can be seen
    const skin = (w, h) => (painted ? kit.surface('plaster', [w, h]) : kit.surface('brick', [w * 1.1, h * 1.1]))
    const wall = group()
    const piece = (w, h, x, y) => wall.add(box(w, h, 0.13, skin(w, h), [x, y, -1.15]))
    piece(0.55, 1.88, -1.39, 1.18); piece(0.4, 1.88, -0.28, 1.18); piece(0.63, 0.48, -0.8, 1.88)
    piece(0.35, 1.88, 0.26, 1.18); piece(0.35, 1.88, 1.49, 1.18); piece(0.88, 0.75, 0.875, 0.615); piece(0.88, 0.38, 0.875, 1.93)
    ;[-1.75, 1.75].forEach((x) => wall.add(box(0.13, 1.88, 2.14, skin(2.1, 1.9), [x, 1.18, 0])))
    all.add(step('wall', wall, 0.9))
  }
  if (has('floor')) all.add(step('floor', box(3.36, 0.05, 2.3, has('tile') ? kit.surface('floortile', [4, 3]) : kit.surface('concrete', [3, 2], '#dcd8d0'), [0, 0.265, 0.02]), 0.2))
  if (has('roof')) {
    const roof = group(), tiles = kit.surface('rooftile', [3, 1.4]), slope = 0.5
    ;[1, -1].forEach((side) => roof.add(put(box(4.3, 0.07, 1.78, tiles, [0, 0, 0]), [0, 2.68, side * 0.76], [side * slope, 0, 0])))
    roof.add(put(tube(0.07, 0.07, 4.34, kit.surface('rooftile', [1, 6]), [0, 0, 0]), [0, 3.11, 0], [0, 0, Math.PI / 2]))
    ;[-1.75, 1.75].forEach((x) => roof.add(put(slab([[-1.2, 0], [1.2, 0], [0, 0.66]], 0.12, painted ? kit.surface('plaster') : kit.surface('brick', [1.1, 1.1])), [x - 0.06, 2.28, 0], [0, Math.PI / 2, 0])))
    all.add(step('roof', roof, 1.2))
  }
  if (has('door')) {
    const wood = kit.surface('darkwood'), door = group()
    ;[[-1.09, 1.0], [-0.51, 1.0]].forEach(([x, y]) => door.add(box(0.06, 1.42, 0.18, wood, [x, y - 0.03, -1.14])))
    door.add(box(0.64, 0.06, 0.18, wood, [-0.8, 1.66, -1.14]))
    if (painted) door.add(box(0.52, 1.36, 0.05, wood, [-0.8, 0.95, -1.12], 0.01), ball(0.03, kit.metal('#d4af37'), [-0.61, 0.95, -1.06]))
    ;[[0.46, 1.365], [1.29, 1.365], [0.875, 1.365]].forEach(([x, y]) => door.add(box(0.055, 0.76, 0.17, wood, [x, y, -1.14])))
    ;[0.99, 1.74].forEach((y) => door.add(box(0.88, 0.055, 0.17, wood, [0.875, y, -1.14])))
    door.add(box(0.82, 0.74, 0.015, kit.glass('#cfe9f5', 0.35), [0.875, 1.365, -1.14]))
    all.add(step('door', door, 0.6))
  }
  if (has('pipe') && !painted) {
    const blue = kit.plain('#2f6fd0', { roughness: 0.35 }), yellow = kit.plain('#e8b323', { roughness: 0.45 })
    const run = (points, r, material) => group(points.slice(1).map((point, index) => limb(points[index], point, r, r, material)))
    all.add(step('pipe', group(run([[-1.62, 0.3, -1.03], [-1.62, 1.1, -1.03], [-1.25, 1.1, -1.03]], 0.035, blue), run([[1.6, 0.35, -1.03], [1.6, 1.95, -1.03], [0.2, 1.95, -1.03], [0.2, 1.2, -1.03]], 0.022, yellow), box(0.14, 0.14, 0.06, yellow, [0.2, 1.15, -1.04], 0.01), box(0.14, 0.14, 0.06, yellow, [1.6, 0.6, -1.04], 0.01)), 0.3))
  }
  if (has('device')) {
    const wood = kit.surface('wood'), set = group(box(0.95, 0.05, 0.6, wood, [0.75, 0.78, 0.1], 0.015))
    ;[[0.34, -0.14], [1.16, -0.14], [0.34, 0.34], [1.16, 0.34]].forEach(([x, z]) => set.add(box(0.05, 0.48, 0.05, wood, [x, 0.53, z])))
    ;[0.5, 1].forEach((x) => set.add(box(0.28, 0.04, 0.28, wood, [x, 0.56, 0.62], 0.01), box(0.28, 0.42, 0.03, wood, [x, 0.78, 0.76], 0.01), ...[-0.11, 0.11].flatMap((dx) => [-0.11, 0.11].map((dz) => box(0.03, 0.27, 0.03, wood, [x + dx, 0.42, 0.62 + dz])))))
    set.add(cable([[0.75, 2.2, 0.1], [0.75, 1.9, 0.1], [0.75, 1.72, 0.1]], 0.01, kit.plain('#1f2937')), turned([[0.03, 0.16], [0.1, 0.13], [0.2, 0]], kit.gloss('#1f5f5b', { side: THREE.DoubleSide }), [0.75, 1.56, 0.1]), ball(0.07, kit.glow('#ffe2a8', 3), [0.75, 1.58, 0.1]))
    const bulb = new THREE.PointLight('#ffd9a0', 5, 4); bulb.position.set(0.75, 1.5, 0.1); set.add(bulb)
    set.add(box(0.6, 0.6, 0.42, kit.surface('wood', [1, 1], '#f1ece4'), [-1.35, 0.59, -0.82], 0.02), box(0.64, 0.05, 0.46, kit.gloss('#f5f5f4'), [-1.35, 0.91, -0.82], 0.01), cable([[-1.35, 0.92, -1], [-1.35, 1.14, -1], [-1.35, 1.14, -0.8], [-1.35, 1.06, -0.78]], 0.018, kit.metal()))
    all.add(step('device', set, 0.4))
  }
  return all
}

// ---------------------------------------------------------------------------------------------- Food
export const apple = (kit, at = [0, 0, 0], size = 1) => put(group(turned([[0, 0.1], [0.1, 0.03], [0.2, 0.03], [0.32, 0.16], [0.36, 0.36], [0.3, 0.53], [0.18, 0.6], [0.08, 0.56], [0, 0.49]], kit.surface('applered', [2, 1])), cable([[0, 0.48, 0], [0.01, 0.6, 0], [0.05, 0.7, 0.02]], 0.015, kit.plain('#5b4024')), put(leaf(kit, 0.22), [0.02, 0.62, 0], [-1.2, 0.5, 0])), at, [0, at[0] * 3, 0], size)
export function pineapple(kit, at = [0, 0, 0], size = 1) {
  const all = group(ball(0.36, kit.surface('pineapple', [3, 2]), [0, 0.48, 0], [1, 1.35, 1]))
  for (let index = 0; index < 24; index++) {
    const t = index / 24, blade = ball(0.05, kit.plain('#4d7c3a', { roughness: 0.7 }), [0, 0.2, 0], [0.8, 4.4 - t * 1.4, 0.3]), holder = group(blade)
    holder.position.y = 0.88 + t * 0.12; holder.rotation.set(0.75 * (1 - t), index * 2.4, 0, 'YXZ'); all.add(holder)
  }
  return put(all, at, [0, 0, 0], size)
}
export const cucumber = (kit, at = [0, 0, 0], size = 1) => put(new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.8, 12, 28), kit.surface('cucumber', [2, 1])), at, [0, 0.5, Math.PI / 2], size)
export const tomato = (kit, at = [0, 0, 0], size = 1) => put(group(ball(0.15, kit.gloss('#c8201c'), [0, 0.14, 0], [1, 0.94, 1]), many(5, new THREE.ConeGeometry(0.02, 0.12, 4), kit.plain('#4d7c0f'), (index) => [[Math.cos(index * 1.257) * 0.05, 0.285, Math.sin(index * 1.257) * 0.05], [Math.sin(index * 1.257) * 1.4, 0, -Math.cos(index * 1.257) * 1.4]])), at, [0, 0, 0], size)
export function lettuce(kit, at = [0, 0, 0], size = 1) {
  const all = group()
  for (let index = 0; index < 16; index++) {
    const t = index / 16, blade = flatLeaf(kit, 0.8 - t * 0.2, 0.25 + t * 1.05, t > 0.5 ? '#e9ffb8' : '#c4f288'); blade.children[0].scale.y *= 2
    const holder = group(blade); holder.rotation.y = index * 2.4; holder.position.y = 0.06; all.add(holder)
  }
  return put(all, at, [0, 0, 0], size)
}
const PIECES = ['#f3e6b8', '#f2c230', '#9cc56a', '#c8201c', '#f5ecec']
const pieces = (kit, count, place, seed) => group(PIECES.map((colour, index) => many(count, new THREE.BoxGeometry(0.13, 0.11, 0.13), kit.gloss(colour, { roughness: 0.45, clearcoat: 0.6 }), place, seed + index * 13)))

export function salad(kit, { done }) {
  const has = (id) => done.includes(id), served = has('serve')
  const all = table(kit)
  const bowl = turned([[0, 0.02], [0.42, 0.02], [0.72, 0.2], [0.92, 0.52], [1, 0.8], [0.97, 0.8], [0.88, 0.53], [0.68, 0.24], [0.4, 0.07], [0, 0.06]], kit.glass('#e4f2f7', 0.34), [-0.9, 0, 0.75])
  const plate = turned([[0, 0.02], [0.6, 0.02], [0.8, 0.07], [1.16, 0.15], [1.16, 0.18], [0.78, 0.11], [0.58, 0.06], [0, 0.06]], kit.gloss('#fbfaf7'), [1.5, 0, 0.75])
  all.add(plate)
  if (!has('mix')) {
    if (has('cut')) {
      all.add(box(1.9, 0.07, 1.05, kit.surface('wood', [1, 1], '#f0d9b5'), [-1.35, 0.035, -0.95], 0.03))
      all.add(step('cut', pieces(kit, 9, (_, next) => [[-1.5 + (next() - 0.5) * 1.3, 0.13 + next() * 0.06, -0.95 + (next() - 0.5) * 0.7], [next() * 0.4, next() * 3, next() * 0.4]], 5), 0.4))
      all.add(group(put(slab([[0, 0], [0.9, 0.02], [1.02, 0.14], [0, 0.2]], 0.012, kit.metal('#dfe3e8', 0.16)), [-0.35, 0.1, -0.75], [-Math.PI / 2, 0, 0.35]), put(box(0.5, 0.06, 0.13, kit.surface('darkwood')), [-0.6, 0.1, -0.94], [0, 0.35, 0])))
    } else {
      const fruit = put(group(apple(kit, [-2.3, 0, -0.75]), apple(kit, [-1.6, 0, -0.35], 0.95), pineapple(kit, [-0.85, 0, -1.05]), put(cucumber(kit), [-1.75, 0.13, -1.2], [0, 0.3, Math.PI / 2]), tomato(kit, [-0.35, 0, -0.45]), tomato(kit, [-0.1, 0, -0.7]), tomato(kit, [-0.55, 0, -0.18])), [0.1, 0, -0.6])
      all.add(fruit)
      const spots = [[-2.2, 0.36, -1.35, 0.37], [-1.5, 0.34, -0.95, 0.35], [-0.75, 0.5, -1.65, 0.42]]
      const around = (index, next) => { const [x, y, z, r] = spots[index % 3], a = next() * 3.1, h = (next() - 0.3) * 0.7; return [[x + Math.cos(a) * r * Math.cos(h), y + Math.sin(h) * r, z + Math.sin(a) * r * Math.cos(h)], [0, 0, 0], 0.5 + next()] }
      all.add(has('wash') ? many(120, new THREE.SphereGeometry(0.018, 10, 8), kit.water('#dff4ff', 0.8), around, 9) : grains(110, 0.026, kit.surface('darksoil'), around, 9))
    }
  }
  if (!has('leaf')) all.add(lettuce(kit, [1.45, 0, -1.05]), has('wash') ? many(60, new THREE.SphereGeometry(0.016, 8, 6), kit.water('#dff4ff', 0.8), (_, next) => [[1.35 + (next() - 0.5) * 0.9, 0.2 + next() * 0.15, -0.95 + (next() - 0.5) * 0.7]]) : grains(50, 0.022, kit.surface('darksoil'), (_, next) => [[1.35 + (next() - 0.5) * 0.9, 0.2 + next() * 0.15, -0.9 + (next() - 0.5) * 0.7]]))
  if (has('sauce') && !served) all.add(step('sauce', turned([[0, 0.3], [0.7, 0.3], [0.68, 0.24], [0.4, 0.08], [0, 0.07]], kit.gloss('#f6e9c6'), [-0.9, 0, 0.75]), 0.4))
  if (has('mix') && !served) all.add(step('mix', pieces(kit, 9, (_, next) => { const a = next() * 6.28, r = Math.sqrt(next()) * 0.62; return [[-0.9 + Math.cos(a) * r, 0.33 + next() * 0.14, 0.75 + Math.sin(a) * r], [next(), next() * 3, next()]] }, 21), 0.8))
  if (has('leaf')) {
    const bed = group()
    for (let index = 0; index < 11; index++) { const blade = flatLeaf(kit, 1, 0.16, '#c4f288'); blade.children[0].scale.y *= 1.7; const holder = group(blade); holder.position.set(1.5, 0.1 + index * 0.008, 0.75); holder.rotation.y = index * 2.4; bed.add(holder) }
    all.add(step('leaf', bed, 0.6))
  }
  if (served) all.add(step('serve', group(pieces(kit, 11, (_, next) => { const a = next() * 6.28, r = Math.sqrt(next()) * 0.55; return [[1.5 + Math.cos(a) * r, 0.2 + (0.6 - r) * 0.55 * next() + 0.05, 0.75 + Math.sin(a) * r], [next(), next() * 3, next()]] }, 31), put(leaf(kit, 0.25, '#7fc24a'), [1.45, 0.62, 0.75], [-1.2, 0, 0]), put(leaf(kit, 0.22, '#7fc24a'), [1.5, 0.62, 0.8], [-1.2, 2, 0])), 0.9))
  all.add(bowl)
  return all
}

// ---------------------------------------------------------------------------------------------- Kitchen devices
const plugIn = (kit, from, socket) => group(cable([from, [from[0] + 0.25, 0.05, from[2] + 0.1], [(from[0] + socket[0]) / 2, 0.05, from[2] + 0.15], [socket[0] - 0.35, 0.05, socket[2] + 0.75], [socket[0] - 0.08, 0.1, socket[2] + 0.5], [socket[0], socket[1] - 0.45, socket[2] + 0.3], [socket[0], socket[1], socket[2] + 0.12]], 0.028, kit.plain('#23272e')), box(0.15, 0.2, 0.14, kit.plain('#23272e'), [socket[0], socket[1], socket[2] + 0.1], 0.04))
const kitchen = (kit, at) => group(table(kit), box(9, 4, 0.1, kit.surface('floortile', [9, 4], '#9fbfbd'), [0, 2, -1.7]), box(0.36, 0.36, 0.05, kit.gloss('#ffffff'), [at[0], at[1], -1.63], 0.03), ...[-0.05, 0.05].map((x) => tube(0.018, 0.018, 0.02, kit.plain('#111827'), [at[0] + x, at[1], -1.6]).rotateX(Math.PI / 2)))

export function cooker(kit, { done }) {
  const has = (id) => done.includes(id), seated = has('seat'), hot = has('cook')
  const socket = [2.55, 1.15, -1.66], all = kitchen(kit, socket), white = kit.gloss('#f4f1ea'), steel = kit.surface('brushed', [3, 1])
  const body = group(turned([[0, 0.05], [0.74, 0.05], [0.88, 0.14], [0.96, 0.5], [0.96, 0.98], [0.9, 1.06], [0.76, 1.06], [0.76, 0.2], [0, 0.2]], white), turned([[0.965, 0.52], [0.975, 0.56], [0.975, 0.62], [0.965, 0.66]], kit.metal('#b08d57')))
  body.add(tube(0.52, 0.55, 0.07, kit.metal('#a9afb6', 0.35), [0, 0.24, 0]), tube(0.13, 0.13, 0.05, kit.metal('#d8dde2'), [0, 0.3, 0]), ring(0.34, 0.012, kit.metal('#7d848c'), [0, 0.278, 0]))
  if (!has('plate')) body.add(grains(46, 0.03, kit.plain('#fbf7ea', { roughness: 0.6 }), (_, next) => { const a = next() * 6.28, r = 0.14 + next() * 0.38; return [[Math.cos(a) * r, 0.3, Math.sin(a) * r], [next(), next(), next()], [1.5, 0.7, 0.7]] }))
  body.add(box(0.5, 0.42, 0.1, kit.gloss('#2b3038'), [0, 0.5, 0.93], 0.05), ball(0.035, kit.glow(hot ? '#ff3b1f' : '#4b5563', hot ? 4 : 0), [-0.1, 0.61, 0.985]), ball(0.035, kit.glow(has('plug') && !hot ? '#ffc21f' : '#4b5563', has('plug') && !hot ? 4 : 0), [0.1, 0.61, 0.985]), box(0.17, 0.1, 0.05, kit.gloss('#e5e7eb'), [0, hot ? 0.4 : 0.45, 0.99], 0.02))
  const lid = group(turned([[0, 0.3], [0.3, 0.29], [0.7, 0.18], [0.93, 0.02], [0.93, -0.02], [0, -0.02]], white), tube(0.07, 0.08, 0.06, kit.plain('#2b3038'), [0, 0.31, -0.3]), box(0.42, 0.07, 0.13, kit.plain('#2b3038'), [0, 0.1, 0.84], 0.03))
  const hinge = group(put(lid, [0, 0, 0.9])); hinge.position.set(0, 1.1, -0.9); if (!seated) hinge.rotation.x = -1.45
  body.add(hinge); body.position.set(seated ? 0 : 0.9, 0, -0.1); body.rotation.y = -0.15
  all.add(body)
  if (!seated) {
    const pot = group(turned([[0, 0.02], [0.55, 0.02], [0.68, 0.1], [0.72, 0.3], [0.72, 0.8], [0.79, 0.82], [0.79, 0.84], [0.7, 0.83], [0.69, 0.3], [0.64, 0.12], [0, 0.06]], steel))
    if (has('water')) pot.add(step('water', group(grains(700, 0.022, kit.plain('#f8f4e8', { roughness: 0.55 }), (_, next) => { const a = next() * 6.28, r = Math.sqrt(next()) * 0.66; return [[Math.cos(a) * r, 0.36 + next() * 0.03, Math.sin(a) * r], [next() * 3, next() * 3, 0], [1.9, 0.8, 0.8]] }), tube(0.68, 0.68, 0.34, kit.plain('#efe9d8'), [0, 0.19, 0]), tube(0.69, 0.69, 0.2, kit.water('#a9d8ea', 0.42), [0, 0.48, 0])), 0.4))
    if (has('water') && !has('dry')) pot.add(many(90, new THREE.SphereGeometry(0.022, 10, 8), kit.water('#d8f1ff', 0.85), (_, next) => { const a = next() * 6.28; return [[Math.cos(a) * 0.73, 0.15 + next() * 0.62, Math.sin(a) * 0.73], [0, 0, 0], [0.8, 1 + next(), 0.8]] }))
    if (has('dry')) pot.add(step('dry', put(box(0.7, 0.05, 0.5, kit.surface('cloth', [4, 3], '#7fb3c8'), [0, 0, 0], 0.02), [0.5, 0.03, 0.85], [0, 0.4, 0]), 0.3))
    all.add(put(pot, [-1.35, 0, 0.15]))
  }
  if (has('plug')) all.add(step('plug', plugIn(kit, [0.9, 0.12, -0.5], socket), 0.3))
  if (hot) all.add(steam([0, 1.35, -0.45], { opacity: 0.6, size: 0.7 }))
  return all
}

export function stove(kit, { done }) {
  const has = (id) => done.includes(id), on = has('on') && !has('off'), hot = has('mode')
  const socket = [2.7, 1.15, -1.66], all = kitchen(kit, socket)
  all.add(box(3, 0.16, 2.3, kit.plain('#3b4048', { metalness: 0.6 }), [-0.1, 0.08, 0.1], 0.05), box(2.96, 0.035, 2.26, kit.gloss('#0b0d11', { roughness: 0.06 }), [-0.1, 0.18, 0.1], 0.015))
  all.add(put(ring(1.02, 0.008, kit.plain('#8b9098'), [0, 0, 0]), [-0.1, 0.2, -0.1], [Math.PI / 2, 0, 0]))
  if (hot) { const coil = group(...[0.3, 0.6, 0.85, 0.96].map((r) => ring(r, 0.035, kit.glow(has('off') ? '#a61a08' : '#ff3a12', has('off') ? 1 : 3.2), [0, 0, 0]))); all.add(put(coil, [-0.1, 0.185, -0.1])) }
  const panel = sign(on ? (hot ? 'LẨU  180 °C' : '– – – –') : 'TẮT', { width: 1, height: 0.22, color: on ? '#ff5a36' : '#6b7280', back: '#0b0d11', glow: true, size: 42 })
  all.add(put(panel, [-0.1, 0.202, 1.03], [-Math.PI / 2, 0, 0]))
  ;[-0.95, 0.75].forEach((x) => all.add(put(ring(0.08, 0.008, kit.glow(on ? '#ffffff' : '#6b7280', on ? 1.6 : 0.2), [0, 0, 0]), [x, 0.2, 1.03], [Math.PI / 2, 0, 0])))
  if (!has('clean')) all.add(grains(60, 0.035, kit.surface('soil'), (_, next) => [[-0.1 + (next() - 0.5) * 2.2, 0.205, -0.1 + (next() - 0.5) * 1.6], [next(), next(), 0], [1, 0.35, 1]]), ...[[-0.8, 0.4], [0.5, -0.5], [0.3, 0.5]].map(([x, z]) => tube(0.16, 0.19, 0.012, kit.water('#a8703a', 0.55), [x, 0.205, z])))
  if (has('pot')) {
    const steel = kit.metal('#d5d9de', 0.2)
    const pot = group(turned([[0, 0.01], [0.78, 0.01], [0.86, 0.06], [0.88, 0.2], [0.88, 0.74], [0.93, 0.76], [0.86, 0.77], [0.85, 0.2], [0, 0.07]], steel), tube(0.85, 0.85, 0.02, kit.gloss(hot ? '#b9502a' : '#c9824e', { roughness: 0.15 }), [0, 0.6, 0]))
    ;[-1, 1].forEach((side) => pot.add(put(ring(0.16, 0.03, steel, [0, 0, 0], [Math.PI / 2, 0, 0]), [side * 0.98, 0.62, 0], [Math.PI / 2, 0, 0])))
    pot.add(many(12, new THREE.SphereGeometry(0.1, 20, 14), kit.plain('#e9d9bf', { roughness: 0.6 }), (_, next) => { const a = next() * 6.28, r = next() * 0.65; return [[Math.cos(a) * r, 0.61, Math.sin(a) * r], [0, 0, 0], [1, 0.6, 1]] }), many(14, new THREE.TorusGeometry(0.055, 0.016, 8, 20), kit.plain('#6aa84f'), (_, next) => { const a = next() * 6.28, r = next() * 0.7; return [[Math.cos(a) * r, 0.625, Math.sin(a) * r], [Math.PI / 2 + next() * 0.4, 0, 0]] }, 5), many(4, new THREE.SphereGeometry(0.11, 20, 14), kit.gloss('#c8321f'), (_, next) => { const a = next() * 6.28, r = next() * 0.6; return [[Math.cos(a) * r, 0.62, Math.sin(a) * r], [0, 0, 0], [1, 0.5, 1]] }, 17))
    all.add(step('pot', put(pot, [-0.1, 0.2, -0.1]), 0.8))
    if (hot) all.add(steam([-0.1, 0.85, -0.1], { spread: 1, count: 12, opacity: has('off') ? 0.22 : 0.6, size: 0.7 }))
  }
  if (has('plug')) all.add(step('plug', plugIn(kit, [1.38, 0.1, -0.6], socket), 0.3))
  return all
}

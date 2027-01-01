import { THREE, ball, box, cable, grains, group, limb, many, put, ring, sign, slab, step, tube, turned } from './kit'
import { apple, cucumber, lettuce, pineapple, table, tomato } from './home'

const MM = 0.06 // scene units to a millimetre for the key ring work

const bolt = (kit, at) => put(group(tube(0.11, 0.11, 0.07, kit.metal('#9aa3ad', 0.35), [0, 0.035, 0]), many(1, new THREE.CylinderGeometry(0.055, 0.055, 0.03, 6), kit.plain('#1f2937'), () => [[0, 0.062, 0]])), at)
/** Hình 4.8, one unit to 72 mm: base 360 × 40, two stands, shaft Ø30 with Ø21 ends. */
export function joining(kit, { done }) {
  const has = (id) => done.includes(id), steel = kit.surface('brushed', [1, 1], '#c8d2dc'), dark = kit.surface('brushed', [1, 1], '#a8b4c2')
  const all = table(kit), ghost = new THREE.MeshStandardMaterial({ color: '#60a5fa', transparent: true, opacity: 0.16, depthWrite: false }); ghost.userData.own = true
  all.add(step('base', box(5, 0.5, 0.95, has('base') ? dark : ghost, [0, 0.25, 0], 0.03), 0.8))
  const stands = group(), skin = has('stand') ? steel : ghost
  ;[-1, 1].forEach((side) => {
    const profile = [[0, 0], [1.05, 0], [1.05, 0.18], [0.3, 0.18], [0.24, 0.24], [0.24, 1.95], [0, 1.95]].map(([x, y]) => [side * (x - 0.24 + 0.72) , y])
    stands.add(slab(side < 0 ? profile.reverse() : profile, 0.86, skin, [0, 0.5, -0.43], has('stand') ? 0.012 : 0))
    if (has('stand')) [-0.25, 0.25].forEach((z) => stands.add(bolt(kit, [side * 1.3, 0.69, z])))
    if (has('stand')) stands.add(put(ring(0.17, 0.02, kit.metal('#6b7280')), [side * 0.73, 2.1, 0], [0, Math.PI / 2, 0]))
  })
  all.add(step('stand', stands, 1))
  const shaft = has('shaft') ? kit.metal('#e1e5ea', 0.16) : ghost
  all.add(step('shaft', group(tube(0.15, 0.15, 2.05, shaft, [0, 0, 0]), tube(0.21, 0.21, 0.94, shaft, [0, 0, 0])).rotateZ(Math.PI / 2).translateX(2.1), 1.1))
  return all
}

const vice = (kit, width = 1.3) => {
  const iron = kit.plain('#2f5d8a', { roughness: 0.55, metalness: 0.3 }), jaw = kit.surface('brushed', [1, 1], '#9aa5b1')
  return group(box(width, 1, 0.6, iron, [0, 0.5, -0.62], 0.06), box(width, 1, 0.6, iron, [0, 0.5, 0.62], 0.06), box(width * 0.7, 0.4, 2, iron, [0, 0.2, 0], 0.05), box(width, 0.28, 0.09, jaw, [0, 0.9, -0.3]), box(width, 0.28, 0.09, jaw, [0, 0.9, 0.3]), put(tube(0.06, 0.06, 0.7, kit.metal(), [0, 0, 0]), [0, 0.45, 1.2], [Math.PI / 2, 0, 0]), put(tube(0.035, 0.035, 1, kit.metal(), [0, 0, 0]), [0, 0.45, 1.5], [0, 0, 0.5]))
}
const bench = (kit) => group(table(kit), grains(160, 0.02, kit.metal('#c4cad1'), (_, next) => [[(next() - 0.5) * 3, 0.015, (next() - 0.2) * 1.6], [next(), next(), next()], 0.5 + next()]))

export function saw(kit, { choice }) {
  const all = bench(kit), steel = kit.surface('brushed', [2, 1]), x = (mm) => -1.9 + mm * MM
  all.add(put(vice(kit, 1.5), [-1, 0, 0]), box(70 * MM, 0.22, 0.5, steel, [x(35), 1.12, 0]), box(0.018, 0.225, 0.505, kit.plain('#dc2626'), [x(50), 1.12, 0]))
  // A strip scale along the piece: 10 mm marks
  for (let mm = 0; mm <= 70; mm += 10) all.add(box(0.012, 0.004, mm % 50 ? 0.12 : 0.24, kit.plain('#111827'), [x(mm), 1.233, 0.19]))
  const at = { on: 50, near: 51.4, far: 65, in: 48 }[choice]
  if (at) {
    const frame = kit.plain('#c2410c', { roughness: 0.4, metalness: 0.3 })
    const hack = group(box(0.035, 0.2, 2.9, kit.metal('#8b949e', 0.3), [0, 0, 0]), many(70, new THREE.ConeGeometry(0.018, 0.04, 3), kit.metal('#8b949e'), (index) => [[0, -0.11, -1.4 + index * 0.04], [Math.PI, 0, 0]]), limb([0, 0, -1.45], [0, 0.85, -1.45], 0.04, 0.04, frame), limb([0, 0.85, -1.45], [0, 0.85, 1.4], 0.04, 0.04, frame), limb([0, 0.85, 1.4], [0, 0, 1.45], 0.04, 0.04, frame), put(box(0.14, 0.75, 0.2, kit.surface('darkwood'), [0, 0, 0], 0.06), [0, 0.15, 1.75], [0.35, 0, 0]))
    all.add(put(hack, [x(at), 1.3, 0.1]))
  } else all.add(put(box(2.6, 0.04, 0.14, kit.metal(), [0, 0, 0]), [1.9, 0.03, 1.2], [0, 0.3, 0]))
  return all
}

export function filing(kit, { size, want }) {
  const all = bench(kit), x = (mm) => -1.9 + mm * MM
  const body = slab([[x(0) + 0.22, 0], [x(size), 0], [x(size), 0.9], [x(0) + 0.22, 0.9], [x(0), 0.68], [x(0), 0.22]], 0.2, kit.surface('brushed', [0.6, 0.6]), [0, 0.86, -0.1], 0.01)
  all.add(put(vice(kit, 1.9), [-0.7, 0, 0]), body, put(ring(0.13, 0.025, kit.metal('#6b7280')), [x(6), 1.5, 0.11], [0, 0, 0]), put(new THREE.Mesh(new THREE.CircleGeometry(0.12, 32), kit.plain('#1f2937')), [x(6), 1.5, 0.112]))
  all.add(box(0.016, 0.94, 0.225, kit.plain('#dc2626'), [x(want), 1.31, 0]))
  const tool = group(box(0.09, 0.34, 1.9, kit.surface('brushed', [1, 1], '#76808b'), [0, 0, 0]), many(90, new THREE.BoxGeometry(0.1, 0.35, 0.006), kit.metal('#4b5563', 0.5), (index) => [[0, 0, -0.93 + index * 0.0208], [0.35, 0, 0]]), limb([0, 0, 0.95], [0, 0, 1.15], 0.05, 0.05, kit.metal()), put(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.5, 10, 24), kit.surface('wood', [1, 1], '#e0a35a')), [0, 0, 1.5], [Math.PI / 2, 0, 0]))
  all.add(put(tool, [x(size) + 0.06, 1.45, 0.2]), grains(Math.round(Math.max(0, 53.4 - size) * 90), 0.014, kit.metal('#dfe3e8', 0.3), (_, next) => [[x(want) + (next() - 0.3) * 0.9, 0.012, (next() - 0.5) * 1.2], [next(), next(), 0], 0.6 + next()]))
  return all
}

/** A gloved hand that holds a rod standing upright at the origin. */
const fist = (kit, colour = '#c9a063') => { const skin = kit.surface('cloth', [2, 2], colour); return group(ball(0.2, skin, [0.16, 0, -0.04], [0.8, 1.15, 1]), ...[0.15, 0.05, -0.05, -0.15].map((y) => cable([[0.2, y, 0.1], [0.02, y, 0.19], [-0.15, y, 0.1], [-0.12, y, -0.05]], 0.055, skin)), limb([0.15, 0.2, 0], [-0.04, 0.3, 0.12], 0.06, 0.05, skin), limb([0.24, -0.03, -0.06], [0.95, -0.25, -0.35], 0.13, 0.17, skin)) }
export function chisel(kit, { choice }) {
  const all = bench(kit), at = { tip: 0.06, right: 0.5, low: 1.55 }[choice]
  all.add(box(2.2, 0.35, 1.5, kit.surface('brushed', [2, 1], '#aeb6bf'), [0, 0.175, 0], 0.02))
  const rod = group(tube(0.1, 0.1, 1.6, kit.metal('#a7afb8', 0.35), [0, 1.35, 0]), ball(0.1, kit.metal('#c4cad1', 0.3), [0, 2.15, 0], [1, 0.5, 1]), slab([[-0.1, 0.6], [0.1, 0.6], [0.16, 0.2], [0, 0], [-0.16, 0.2]], 0.16, kit.metal('#a7afb8', 0.3), [0, 0, -0.08]))
  if (at !== undefined) rod.add(put(fist(kit), [0, 2.0 - at, 0]))
  // Rings on the rod mark 0, 20 and 30 mm from its head
  ;[0.34, 0.5].forEach((down) => rod.add(ring(0.103, 0.008, kit.plain('#1d4ed8'), [0, 2.17 - down, 0])))
  all.add(put(rod, [0, 0.36, 0], [0, 0, -0.16]))
  const hammer = group(put(tube(0.17, 0.17, 0.55, kit.metal('#6b747e', 0.35), [0, 0, 0]), [0, 0, 0]), limb([0.1, 0.05, 0], [2, 0.3, 0.3], 0.07, 0.085, kit.surface('wood', [1, 1], '#d9a566')))
  hammer.position.set(0.5, 3.1, 0)
  hammer.userData.tick = (time) => { hammer.rotation.z = -0.16 + Math.max(0, Math.sin(time * 1.6)) * 0.22 }
  hammer.userData.tick(0); all.add(hammer)
  return all
}

export function breaker(kit, { amps, watts, trips }) {
  const all = group(table(kit), box(8, 4, 0.12, kit.surface('plaster', [3, 2], '#eef0f2'), [0, 2, -1])), white = kit.gloss('#f3f4f6', { roughness: 0.4 }), live = Boolean(amps && !trips)
  all.add(box(2.1, 2.2, 0.3, kit.gloss('#dfe3e8'), [-1.3, 1.5, -0.8], 0.06), box(1.8, 0.14, 0.08, kit.surface('brushed'), [-1.3, 1.5, -0.62]))
  const unit = group(box(1.1, 1.3, 0.5, white, [0, 0, 0], 0.05), box(1, 0.5, 0.24, white, [0, 0, 0.34], 0.04), put(sign(amps ? `C${amps}` : '? A', { width: 0.8, height: 0.24, back: '#f3f4f6', size: 76 }), [0, 0.42, 0.256]), put(sign('240 V', { width: 0.6, height: 0.16, back: '#f3f4f6', size: 52 }), [0, -0.42, 0.256]), put(box(0.62, 0.14, 0.34, kit.plain('#111827'), [0, 0, 0], 0.03), [0, live ? 0.1 : -0.1, 0.5], [live ? -0.5 : 0.5, 0, 0]))
  ;[-0.28, 0.28].forEach((x) => [0.58, -0.58].forEach((y) => unit.add(put(tube(0.07, 0.07, 0.05, kit.metal('#b9a46a'), [0, 0, 0]), [x, y, 0.24], [Math.PI / 2, 0, 0]))))
  all.add(put(unit, [-1.3, 1.5, -0.45]))
  const wire = (colour, x, z) => group(cable([[x, 3.9, -0.7], [x, 2.9, -0.6], [x, 2.1, -0.3]], 0.045, kit.gloss(colour)), cable(watts === 2500 ? [[x, 0.9, -0.3], [x + 0.15, 0.5, -0.6], [0.1, 0.45 + z, -0.85], [0.9, 0.7 + z, -0.8], [1.3, 1.05, -0.5]] : [[x, 0.9, -0.3], [x + 0.1, 0.25, z], [-0.5, 0.06, z + 0.15], [0.3, 0.05, z + 0.2], [1.1, 0.12, z]], 0.045, kit.gloss(colour)))
  all.add(wire('#c8201c', -1.58, 0), wire('#1d4ed8', -1.02, 0.13))
  const load = { 800: () => group(turned([[0, 0.05], [0.6, 0.05], [0.72, 0.1], [0.78, 0.22], [0.82, 0.5], [0.82, 0.78], [0.83, 0.79], [0.82, 0.82], [0.79, 0.93], [0.7, 1.03], [0.5, 1.12], [0.25, 1.16], [0, 1.17]], white), box(0.4, 0.34, 0.1, kit.gloss('#2b3038'), [0, 0.48, 0.78], 0.04)), 1500: () => group(tube(0.5, 0.56, 0.1, kit.plain('#1f2937'), [0, 0.05, 0]), turned([[0, 0.1], [0.5, 0.1], [0.55, 0.3], [0.42, 1.15], [0.36, 1.2], [0, 1.24]], kit.metal('#d5d9de', 0.2)), ball(0.07, kit.plain('#1f2937'), [0, 1.3, 0]), cable([[0.44, 1.05, 0], [0.86, 1, 0], [0.85, 0.5, 0], [0.55, 0.32, 0]], 0.06, kit.plain('#1f2937')), limb([-0.38, 0.95, 0], [-0.6, 1.1, 0], 0.11, 0.05, kit.metal('#d5d9de', 0.2))), 2500: () => group(put(new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 0.9, 16, 40), white), [0, 1.5, -0.3], [0, 0, Math.PI / 2]), limb([-0.3, 0.95, -0.3], [-0.3, -0.05, -0.3], 0.045, 0.045, kit.metal('#c8201c', 0.5)), limb([0.3, 0.95, -0.3], [0.3, -0.05, -0.3], 0.045, 0.045, kit.metal('#1d4ed8', 0.5))) }[watts]()
  load.add(put(sign(`${watts} W`, { width: 0.72, height: 0.24, size: 62 }), watts === 2500 ? [0, 1.55, 0.27] : [0, 0.2, 0.95]), ball(0.05, kit.glow(live ? '#ff3b1f' : '#4b5563', live ? 4 : 0), watts === 2500 ? [0, 1.25, 0.2] : [0, watts === 800 ? 0.6 : 0.06, watts === 800 ? 0.85 : 0.56]))
  all.add(put(load, [1.55, 0, 0]))
  return all
}

// ---------------------------------------------------------------------------------------------- Things on a tray
const bag = (kit, text, colour) => group(box(0.95, 0.42, 0.66, kit.surface('cloth', [5, 4], colour), [0, 0.22, 0], 0.17), put(sign(text, { width: 0.6, height: 0.26, size: 56, back: colour }), [0, 0.436, 0], [-Math.PI / 2, 0, 0]))
const heap = (kit, kind, tint) => group(put(new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.42, 40, 4), kit.surface(kind, [3, 2], tint)), [0, 0.21, 0]), grains(260, 0.022, kit.surface(kind, [1, 1], tint), (_, next) => { const a = next() * 6.28, r = Math.sqrt(next()) * 0.62; return [[Math.cos(a) * r, Math.max(0.01, 0.42 * (1 - r / 0.55)) + 0.01, Math.sin(a) * r], [next(), next(), 0], 0.5 + next()] }))
const bucket = (kit, liquid) => group(turned([[0, 0], [0.32, 0], [0.42, 0.6], [0.45, 0.6], [0.45, 0.63], [0.4, 0.63], [0.3, 0.03], [0, 0.03]], kit.surface('brushed', [3, 1])), tube(0.385, 0.38, 0.02, liquid, [0, 0.5, 0]))
const jar = (kit, text, colour) => group(turned([[0, 0], [0.26, 0], [0.28, 0.05], [0.28, 0.46], [0.2, 0.56], [0.2, 0.62], [0, 0.62]], kit.gloss(colour)), tube(0.22, 0.22, 0.12, kit.gloss('#b91c1c'), [0, 0.66, 0]), put(sign(text, { width: 0.4, height: 0.2, size: 60 }), [0, 0.28, 0.285]))
const pliers = (kit, grip, jaws) => put(group(limb([0, 0, 0], [0.12, 0, -0.42], 0.06, 0.025, kit.metal('#8b949e')), limb([0, 0, 0], [-0.12, 0, -0.42], 0.06, 0.025, kit.metal('#8b949e')), tube(0.09, 0.09, 0.09, kit.metal('#6b747e'), [0, 0, 0]), cable([[0, 0, 0], [0.17, 0, 0.2], [0.18, 0, 0.45], [0.11, 0, 0.72]], grip ? 0.055 : 0.028, grip ? kit.gloss(grip) : kit.metal('#8b949e')), cable([[0, 0, 0], [-0.17, 0, 0.2], [-0.18, 0, 0.45], [-0.11, 0, 0.72]], grip ? 0.055 : 0.028, grip ? kit.gloss(grip) : kit.metal('#8b949e')), jaws && box(0.3, 0.07, 0.12, kit.metal('#6b747e'), [0, 0, -0.38], 0.02)), [0, 0.08, -0.14], [0, 0, 0], 0.85)
const roll = (kit, colour) => group(turned([[0.2, 0], [0.38, 0], [0.38, 0.2], [0.2, 0.2], [0.2, 0]], kit.plain(colour, { roughness: 0.35 })), turned([[0.17, 0], [0.2, 0], [0.2, 0.205], [0.17, 0.205], [0.17, 0]], kit.plain('#b08a5a', { roughness: 0.8 })))
const THINGS = {
  cement: (kit) => bag(kit, 'XI MĂNG', '#c9ced3'), sand: (kit) => heap(kit, 'clay', '#ffe9bd'), water: (kit) => bucket(kit, kit.water('#8fd0e6', 0.8)),
  wood: (kit) => group(...[0, 0.14, 0.28].map((y, index) => put(box(1, 0.11, 0.24, kit.surface('wood')), [0, y + 0.06, 0], [0, index * 0.25, 0]))), tile: (kit) => group(...[0, 1, 2, 3].map((index) => put(box(0.7, 0.05, 0.5, kit.surface('rooftile', [0.7, 0.25])), [index * 0.04, 0.05 + index * 0.07, 0]))), glass: (kit) => group(put(box(0.8, 0.9, 0.03, kit.glass('#bfe6ee', 0.45)), [0, 0.45, 0], [-0.2, 0.3, 0])),
  apple: (kit) => group(apple(kit, [-0.2, 0, 0], 0.8), apple(kit, [0.32, 0, 0.1], 0.75)), pineapple: (kit) => pineapple(kit, [0, 0, 0], 0.75), cucumber: (kit) => group(cucumber(kit, [0, 0.12, 0]), put(cucumber(kit), [0.1, 0.12, 0.3], [0, 0.2, Math.PI / 2])), tomato: (kit) => group(tomato(kit, [-0.2, 0, 0]), tomato(kit, [0.14, 0, 0.1]), tomato(kit, [0, 0, -0.25])), lettuce: (kit) => lettuce(kit, [0, 0, 0], 0.85),
  milk: (kit) => group(put(jar(kit, 'SỮA ĐẶC', '#f8fafc'), [-0.25, 0, 0]), put(jar(kit, 'MẬT ONG', '#c9821d'), [0.3, 0, 0.08])), mayo: (kit) => jar(kit, 'MAI-O-NE', '#f6e9c6'),
  meat: (kit) => group(tube(0.5, 0.45, 0.05, kit.gloss('#ffffff'), [0, 0.025, 0]), ball(0.3, kit.gloss('#a8323a'), [0, 0.12, 0], [1.2, 0.35, 0.9]), ball(0.1, kit.gloss('#f3dcd6'), [0.1, 0.2, 0.05], [1.6, 0.3, 0.6])), oil: (kit) => jar(kit, 'DẦU RÁN', '#e6b422'), rice: (kit) => bag(kit, 'GẠO', '#efe6cf'),
  cut: (kit) => group(box(0.5, 0.62, 0.3, kit.gloss('#f3f4f6'), [0, 0.31, 0], 0.03), box(0.3, 0.1, 0.2, kit.plain('#111827'), [0, 0.24, 0.2], 0.02), put(sign('NGẮT', { width: 0.4, height: 0.14, size: 70, back: '#f3f4f6', color: '#15803d' }), [0, 0.5, 0.153])), pen: (kit) => put(group(tube(0.07, 0.07, 0.7, kit.glass('#ffb020', 0.7), [0, 0, 0]), tube(0.02, 0.02, 0.5, kit.metal(), [0, -0.58, 0]), tube(0.075, 0.075, 0.1, kit.metal('#b9a46a'), [0, 0.38, 0])), [0.1, 0.09, 0], [0, 0.5, Math.PI / 2]),
  gloves: (kit) => group(...[-0.27, 0.27].map((x) => { const rubber = kit.plain('#d97706', { roughness: 0.6 }); return put(group(box(0.34, 0.1, 0.45, rubber, [0, 0.06, 0.1], 0.05), ...[-0.12, -0.04, 0.04, 0.12].map((dx, index) => limb([dx, 0.06, -0.1], [dx * 1.3, 0.06, -0.38 - (index % 3 ? 0.05 : 0)], 0.045, 0.04, rubber)), limb([Math.sign(-x) * 0.15, 0.06, 0.08], [Math.sign(-x) * 0.27, 0.06, -0.1], 0.05, 0.045, rubber)), [x, 0, 0]) })),
  shoes: (kit) => group(...[-0.22, 0.22].map((x) => put(group(box(0.3, 0.09, 0.85, kit.plain('#111827', { roughness: 0.8 }), [0, 0.045, 0], 0.04), ball(0.17, kit.gloss('#3f2d20', { roughness: 0.5 }), [0, 0.15, -0.22], [0.85, 0.75, 1.25]), turned([[0.15, 0.1], [0.16, 0.5], [0.13, 0.5], [0.12, 0.12]], kit.gloss('#3f2d20', { roughness: 0.5, side: THREE.DoubleSide }), [0, 0, 0.18])), [x, 0, 0]))),
  pliers: (kit) => pliers(kit, '#c8201c'), wet: (kit) => group(box(0.85, 0.09, 0.6, kit.surface('cloth', [4, 3], '#6aa5bf'), [0, 0.045, 0], 0.04), many(40, new THREE.SphereGeometry(0.025, 8, 6), kit.water('#dff4ff', 0.85), (_, next) => [[(next() - 0.5) * 1, 0.02 + next() * 0.09, (next() - 0.5) * 0.8]])), ring: (kit) => group(ring(0.15, 0.03, kit.metal('#d4af37', 0.15), [-0.2, 0.03, 0]), ring(0.26, 0.035, kit.metal('#d5d9de', 0.15), [0.25, 0.035, 0.05])), bare: (kit) => pliers(kit, null),
  strip: (kit) => pliers(kit, '#d4a017', true), cutp: (kit) => pliers(kit, '#1d4ed8'), screw: (kit) => put(group(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.34, 8, 20), kit.gloss('#c8201c')), tube(0.03, 0.03, 0.62, kit.metal(), [0, -0.5, 0])), [0.2, 0.11, 0], [0, 0.4, Math.PI / 2]), tape: (kit) => roll(kit, '#15171b'), ruler: (kit) => group(box(0.42, 0.4, 0.2, kit.gloss('#eab308'), [-0.2, 0.2, 0], 0.07), box(0.75, 0.02, 0.1, kit.plain('#fde68a'), [0.35, 0.05, 0]), many(14, new THREE.BoxGeometry(0.008, 0.022, 0.06), kit.plain('#111827'), (index) => [[0.04 + index * 0.05, 0.05, 0.02]])), wire: (kit) => group(...[0, 1, 2, 3].map((index) => ring(0.34 - (index % 2) * 0.03, 0.035, kit.gloss(index % 2 ? '#1d4ed8' : '#c8201c'), [0, 0.04 + index * 0.06, 0]))),
  saw: (kit) => group(put(slab([[0, 0], [0.95, 0.1], [0.95, 0.2], [0, 0.34]], 0.015, kit.metal('#d5d9de', 0.2)), [-0.3, 0.06, 0.1], [-Math.PI / 2, 0, 0]), box(0.24, 0.09, 0.42, kit.surface('darkwood'), [-0.4, 0.06, -0.06], 0.04)), glue: (kit) => roll(kit, '#ead9ae'), caliper: (kit) => put(group(box(0.75, 0.06, 0.16, kit.surface('brushed', [1, 1], '#76808b'), [0.2, 0, 0]), put(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.24, 8, 18), kit.surface('wood')), [-0.35, 0, 0], [0, 0, Math.PI / 2])), [0, 0.07, 0], [0, 0.4, 0]),
}
export const THING_IDS = Object.keys(THINGS)
export function tray(kit, { chosen, last, kind }) {
  const all = table(kit)
  if (kind === 'mixer') all.add(box(4.6, 0.05, 3, kit.surface('concrete', [3, 2]), [0, 0.025, 0], 0.02))
  else if (kind === 'basket') all.add(box(4.9, 0.08, 3.3, kit.surface('wood', [1, 2], '#f0d9b5'), [0, 0.04, 0], 0.05))
  else { const red = kit.plain('#9f2a22', { roughness: 0.6, metalness: 0.2 }); all.add(box(4.7, 0.05, 3.1, red, [0, 0.03, 0]), ...[-1.55, 1.55].map((z) => box(4.7, 0.28, 0.06, red, [0, 0.16, z], 0.02)), ...[-2.35, 2.35].map((x) => box(0.06, 0.28, 3.1, red, [x, 0.16, 0], 0.02))) }
  const columns = chosen.length > 6 ? 4 : 3, rows = Math.max(1, Math.ceil(chosen.length / columns))
  chosen.forEach((id, index) => {
    const row = Math.floor(index / columns), inRow = Math.min(columns, chosen.length - row * columns)
    const spot = group(THINGS[id](kit)); spot.position.set(((index % columns) - (inRow - 1) / 2) * (columns === 4 ? 1.15 : 1.45), 0.07, (row - (rows - 1) / 2) * (rows > 2 ? 0.98 : 1.3)); spot.scale.setScalar(columns === 4 || rows > 2 ? 1.05 : 1.3)
    all.add(id === last ? step(id, spot, 0.9) : spot)
  })
  return all
}

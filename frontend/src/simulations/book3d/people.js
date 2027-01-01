import { THREE, ball, box, cable, group, limb, many, put, sign, slab, tube } from './kit'

// People are training manikins with plain faces, as first aid classes use them
function head(kit, at, turn, hair = '#2a1d15') {
  const skin = kit.plain('#dba888', { roughness: 0.55 })
  return put(group(ball(0.21, skin, [0, 0, 0], [0.88, 1.12, 1]), ball(0.222, kit.plain(hair, { roughness: 0.85 }), [0, 0.055, -0.045], [0.9, 1.05, 0.96]), ball(0.035, skin, [0, -0.03, 0.215], [0.8, 1.3, 1]), ...[-0.075, 0.075].map((x) => ball(0.02, kit.gloss('#1f1a17'), [x, 0.03, 0.19])), ...[-1, 1].map((side) => ball(0.045, skin, [side * 0.185, -0.02, 0], [0.5, 1, 0.8])), put(box(0.09, 0.014, 0.02, kit.plain('#a8584a'), [0, 0, 0], 0.006), [0, -0.12, 0.185])), at, turn)
}
const trunkOf = (kit, from, to, colour) => { const cloth = kit.surface('cloth', [6, 4], colour), body = limb(from, to, 0.23, 0.27, cloth); body.scale.z = 1; return body }
/** A figure from joints: each limb is [shoulder or hip, elbow or knee, hand or foot]. */
function person(kit, { neck, hip, face, turn, arms, legs, shirt, trousers = '#33415c' }) {
  const cloth = kit.surface('cloth', [6, 4], shirt), skin = kit.plain('#dba888', { roughness: 0.55 }), jeans = kit.surface('cloth', [6, 6], trousers), shoe = kit.gloss('#23272e', { roughness: 0.5 })
  const all = group(trunkOf(kit, hip, neck, shirt), limb(neck, face.map((value, index) => neck[index] + (value - neck[index]) * 0.7), 0.1, 0.09, skin), head(kit, face, turn))
  arms.forEach(([a, b, c]) => all.add(limb(a, b, 0.105, 0.085, cloth), limb(b, c, 0.07, 0.055, skin), ball(0.075, skin, c, [1, 0.8, 1.15])))
  legs.forEach(([a, b, c]) => { all.add(limb(a, b, 0.15, 0.115, jeans), limb(b, c, 0.11, 0.08, jeans)); all.add(ball(0.11, shoe, [c[0] + 0.05, c[1], c[2]], [1.5, 0.75, 0.9])) })
  return all
}
/** Lies on the back with the head to the left. */
const lying = (kit, tilt) => person(kit, {
  neck: [-0.95, 0.27, 0], hip: [0.05, 0.25, 0], face: [-1.42, tilt ? 0.27 : 0.3, 0], turn: [-Math.PI / 2 + (tilt ? -0.35 : 0.05), 0, Math.PI / 2, 'XYZ'],
  arms: [[[-0.9, 0.27, 0.3], [-0.4, 0.13, 0.55], [0.1, 0.1, 0.6]], [[-0.9, 0.27, -0.3], [-0.4, 0.13, -0.55], [0.1, 0.1, -0.6]]],
  legs: [[[0.15, 0.22, 0.14], [0.95, 0.2, 0.18], [1.75, 0.12, 0.22]], [[0.15, 0.22, -0.14], [0.95, 0.2, -0.18], [1.75, 0.12, -0.22]]], shirt: '#5aa7a0',
})

const HELPERS = {
  check: { neck: [-1.05, 1.0, -0.62], face: [-1.3, 0.86, -0.3], turn: [0.9, 0.5, 0.5], arms: [[[-0.85, 0.95, -0.5], [-0.65, 0.62, -0.4], [-0.6, 0.53, -0.05]], [[-1.25, 0.9, -0.6], [-1.6, 0.6, -0.55], [-1.5, 0.48, -0.2]]] },
  ready: { neck: [-1.05, 1.3, -0.8], face: [-1.15, 1.58, -0.58], turn: [0.55, 0.2, 0], arms: [[[-0.85, 1.25, -0.7], [-0.9, 0.8, -0.45], [-1.2, 0.5, -0.08]], [[-1.25, 1.25, -0.7], [-1.6, 0.85, -0.5], [-1.56, 0.56, -0.05]]] },
  press: { neck: [-0.55, 1.42, -0.4], face: [-0.55, 1.68, -0.18], turn: [0.7, 0, 0], arms: [[[-0.32, 1.35, -0.3], [-0.42, 0.95, -0.12], [-0.55, 0.58, 0.02]], [[-0.78, 1.35, -0.3], [-0.68, 0.95, -0.12], [-0.56, 0.62, 0.0]]] },
  breath: { neck: [-1.12, 0.94, -0.5], face: [-1.36, 0.72, -0.08], turn: [1.25, 0.1, 0.9], arms: [[[-0.9, 0.9, -0.42], [-0.95, 0.6, -0.3], [-1.2, 0.42, -0.05]], [[-1.32, 0.86, -0.5], [-1.72, 0.6, -0.35], [-1.6, 0.52, -0.04]]] },
}
const ROOM = (kit) => group(box(12, 0.2, 8, kit.surface('floortile', [8, 5]), [0, -0.1, 0]), box(12, 4, 0.1, kit.surface('plaster', [4, 2], '#eaf1f4'), [0, 2, -2.6]))

export function aid(kit, { done, last }) {
  if (last === 'hospital') return ambulance(kit)
  const has = (id) => done.includes(id), all = group(ROOM(kit), box(4.6, 0.08, 1.9, kit.plain('#2f6fb0', { roughness: 0.8 }), [0.1, 0.04, 0], 0.03))
  all.add(lying(kit, has('ready')))
  const pose = HELPERS[last]
  if (pose) {
    const x = pose.neck[0], helper = person(kit, { ...pose, hip: [x + 0.05, 0.62, -1.05], legs: [[[x - 0.12, 0.55, -1.05], [x - 0.16, 0.16, -0.62], [x - 0.16, 0.14, -1.45]], [[x + 0.22, 0.55, -1.05], [x + 0.26, 0.16, -0.62], [x + 0.26, 0.14, -1.45]]], shirt: '#c94a3d' })
    if (last === 'press') helper.userData.tick = (time) => { helper.position.y = -0.045 * (0.5 + 0.5 * Math.sin(time * 11)) }
    all.add(helper)
  }
  return all
}
function ambulance(kit) {
  const white = kit.gloss('#f8fafc'), red = kit.gloss('#c8201c'), dark = kit.gloss('#10151c', { roughness: 0.08 })
  const all = group(box(14, 0.2, 9, kit.surface('concrete', [6, 4], '#8f9296'), [0, -0.1, 0]), slab([[-2.1, 0.35], [2.05, 0.35], [2.15, 0.95], [1.75, 1.15], [1.2, 1.95], [-2.1, 1.95]], 1.5, white, [0, 0, -0.75], 0.05))
  all.add(slab([[1.12, 1.2], [1.62, 1.2], [1.2, 1.82], [1.02, 1.82]], 1.62, dark, [0, 0, -0.81]), box(0.75, 0.5, 1.63, dark, [0.5, 1.5, 0], 0.04), box(4.2, 0.13, 1.63, red, [-0.02, 0.9, 0]))
  ;[-1.25, 1.3].forEach((x) => [-0.78, 0.78].forEach((z) => all.add(put(group(tube(0.38, 0.38, 0.24, kit.plain('#15171b', { roughness: 0.85 })), tube(0.2, 0.2, 0.26, kit.metal('#c4cad1'))), [x, 0.38, z], [Math.PI / 2, 0, 0]))))
  ;[[0.62, 0.17], [0.17, 0.62]].forEach(([w, h]) => all.add(box(w, h, 0.02, red, [-1.1, 1.45, 0.82])))
  all.add(put(sign('115', { width: 0.6, height: 0.3, color: '#c8201c', back: '#f8fafc', size: 110 }), [-0.35, 1.48, 0.815]))
  const light = box(0.5, 0.16, 0.9, kit.glow('#2f7bff', 3), [0.3, 2.1, 0], 0.05); all.add(light, box(0.06, 0.16, 0.3, kit.glow('#fff4d0', 2), [2.15, 0.75, 0.5]), box(0.06, 0.16, 0.3, kit.glow('#fff4d0', 2), [2.15, 0.75, -0.5]))
  const blink = new THREE.PointLight('#3b82f6', 12, 6); blink.position.set(0.3, 2.5, 0.6); blink.userData.tick = (time) => { blink.intensity = Math.sin(time * 9) > 0 ? 14 : 2 }; all.add(blink)
  return all
}

export function rescue(kit, { choice }) {
  const safe = choice === 'stick', all = group(ROOM(kit), lying(kit, false))
  const live = kit.gloss('#15171b', { roughness: 0.5 }), copper = kit.metal('#c77b45', 0.3)
  const path = safe ? [[2.6, 3.4, -1.6], [2.2, 1.6, -1.2], [1.2, 0.25, -1.45], [0.3, 0.06, -1.55], [-0.4, 0.05, -1.5]] : [[2.6, 3.4, -1.6], [1.7, 1.7, -0.9], [0.5, 0.75, -0.25], [-0.35, 0.56, 0], [-0.7, 0.3, 0.55], [-0.5, 0.06, 0.9]]
  const end = path.at(-1); all.add(cable(path, 0.035, live), ball(0.04, copper, end), limb(end, [end[0] + 0.12, end[1], end[2] + 0.1], 0.018, 0.012, copper))
  if (!safe) { const arc = group(...[0, 1, 2].map((index) => cable([[-0.35, 0.56, 0.02], [-0.25 + index * 0.1, 0.72, 0.1], [-0.35 + index * 0.13, 0.84, 0.05], [-0.2 + index * 0.1, 0.98, 0.12]], 0.008, kit.glow('#9ad4ff', 5)))); arc.userData.tick = (time) => { arc.visible = Math.sin(time * 23) + Math.sin(time * 37) > 0.3 }; all.add(arc) }
  if (!choice) return all
  const hand = { stick: [-1.15, 1.25, 1.05], metal: [-1.15, 1.25, 1.05], hand: [-0.75, 0.6, 0.55], water: [-1.1, 1.3, 0.75] }[choice]
  const bend = choice === 'hand', x = -1.9
  const helper = person(kit, { neck: bend ? [-1.5, 1.35, 1] : [x, 1.62, 1.1], hip: [x - 0.05, 0.98, 1.15], face: bend ? [-1.28, 1.6, 0.95] : [x + 0.05, 1.98, 1.1], turn: [0.2, 1.3, 0], arms: [[bend ? [-1.45, 1.25, 0.8] : [x + 0.1, 1.55, 0.88], bend ? [-1.1, 0.95, 0.65] : [x + 0.4, 1.3, 0.8], hand], [bend ? [-1.5, 1.25, 1.25] : [x + 0.05, 1.55, 1.36], bend ? [-1.15, 0.9, 1] : [x + 0.35, 1.25, 1.35], bend ? [-0.8, 0.5, 0.7] : [x + 0.62, 1.22, 1.15]]], legs: [[[x - 0.08, 0.92, 1.02], [x + 0.05, 0.5, 0.98], [x - 0.05, 0.1, 1]], [[x - 0.08, 0.92, 1.28], [x - 0.02, 0.5, 1.35], [x - 0.12, 0.1, 1.36]]], shirt: '#c94a3d' })
  all.add(helper)
  if (choice === 'stick') all.add(limb([-1.7, 1.28, 1.3], [0.95, 0.35, -1.3], 0.045, 0.04, kit.surface('wood', [1, 4], '#e0b476')))
  if (choice === 'metal') all.add(limb([-1.7, 1.28, 1.3], [-0.3, 0.68, 0], 0.035, 0.035, kit.metal('#b9c0c8', 0.25)))
  if (choice === 'water') { const pour = many(60, new THREE.SphereGeometry(0.035, 10, 8), kit.water('#bfe6fb', 0.9), (_, next) => { const t = next(); return [[-1 + t * 0.75, 1.3 - t * t * 0.7 + (next() - 0.5) * 0.14, 0.7 - t * 0.7 + (next() - 0.5) * 0.15]] }); all.add(put(tube(0.24, 0.17, 0.34, kit.gloss('#2f6fd0'), [0, 0, 0]), [-1.12, 1.32, 0.72], [0.5, 0, -1.1]), pour) }
  return all
}

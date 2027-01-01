import { THREE, ball, box, cable, flatLeaf, grains, group, limb, many, plant, put, roots, sign, slab, steam, step, tube, turned } from './kit'
import { table } from './home'

const drops = (kit, count, [x, y, z], spread, r = 0.03) => {
  const all = group(many(count, new THREE.SphereGeometry(r, 10, 8), kit.water('#bfe6fb', 0.85), (_, next) => [[(next() - 0.5) * spread, next() * 1.1, (next() - 0.5) * spread * 0.7], [0, 0, 0], [0.7, 1.5, 0.7]], 4))
  all.position.set(x, y, z); all.userData.tick = (time) => { all.position.y = y - ((time * 0.9) % 0.5) }
  return all
}
const stem = (kit, old) => (old ? kit.surface('bark', [1, 4]) : kit.surface('bark', [1, 4], '#a9c77c'))
const pot = (kit, wet) => group(turned([[0, 0], [0.62, 0], [0.8, 0.9], [0.88, 0.9], [0.88, 1.06], [0.78, 1.06], [0.76, 0.9]], kit.surface('clay', [3, 1], '#d9825b')), tube(0.76, 0.72, 0.06, kit.surface(wet ? 'darksoil' : 'soil', [2, 2]), [0, 0.92, 0]), grains(130, 0.04, kit.surface(wet ? 'darksoil' : 'soil'), (_, next) => { const a = next() * 6.28, r = Math.sqrt(next()) * 0.7; return [[Math.cos(a) * r, 0.95, Math.sin(a) * r], [next(), next(), 0], 0.5 + next()] }))

export function cutting(kit, { done }) {
  const has = (id) => done.includes(id), all = table(kit)
  // The pot moves to the middle once the twig stands in it
  const at = has('stick') ? 0.2 : 1.35
  all.add(put(pot(kit, has('care')), [at, 0, 0]))
  if (has('choose')) {
    const short = has('cut'), twig = plant(kit, short ? { height: 1.15, r: 0.055, stem: stem(kit), leaves: 3, from: 0.72, size: 0.42 } : { height: 2.1, r: 0.055, stem: stem(kit), leaves: 11, from: 0.2, size: 0.55 })
    if (short) { const tip = tube(0.056, 0.01, 0.16, kit.plain('#e9e0b6'), [0, -0.05, 0]); tip.rotation.z = 0.5; twig.add(tip) }
    if (has('dip') && !has('stick')) twig.add(tube(0.066, 0.05, 0.24, kit.plain('#f0e6ee', { roughness: 0.9 }), [0, 0.08, 0]))
    if (has('stick')) all.add(step('stick', put(twig, [at, 0.78, 0]), 0.9))
    else if (has('dip')) all.add(step('dip', put(twig, [-1.1, 0.2, 0.2], [0, 0, 0.1]), 0.9))
    else all.add(step(short ? 'cut' : 'choose', put(twig, [-1.9, 0.12, 0.5], [0, 0.2, -Math.PI / 2 + 0.06]), 0.5))
  }
  if (has('cut') && !has('dip')) { const blade = kit.metal('#dfe3e8', 0.18); all.add(put(group(slab([[0, 0], [0.55, 0.05], [0.5, 0.15], [0, 0.12]], 0.02, blade), slab([[0, 0], [0.5, -0.12], [0.55, -0.02], [0, 0.1]], 0.02, blade), limb([0, 0.05, 0], [-0.75, -0.18, 0], 0.045, 0.05, kit.plain('#b91c1c')), limb([0, 0.05, 0], [-0.75, 0.25, 0], 0.045, 0.05, kit.plain('#b91c1c'))), [-1, 0.06, 1.25], [-Math.PI / 2, 0, 0.3])) }
  if (has('cut') && !has('stick')) all.add(put(group(turned([[0, 0.02], [0.3, 0.02], [0.32, 0.5], [0.34, 0.5], [0.34, 0], [0, 0]], kit.glass()), tube(0.3, 0.29, 0.22, kit.water('#c08bc4', 0.5), [0, 0.14, 0]), put(sign('Kích rễ', { width: 0.42, height: 0.16, size: 50 }), [0, 0.3, 0.35])), [-1.1, 0, 0.2]))
  if (has('care')) {
    all.add(drops(kit, 40, [at, 1.7, 0], 1.1))
    // A window in the pot shows the new roots
    const view = group(box(0.8, 0.55, 0.04, kit.surface('darksoil'), [0, 0, 0], 0.02), put(roots(kit, { length: 0.42, r: 0.014, colour: '#f4ead0' }), [0, 0.24, 0.05])); view.children[1].scale.z = 0.15
    all.add(put(view, [at, 0.52, 0.79], [-0.2, 0, 0]))
  }
  return all
}

const trunk = (kit) => group(turned([[0.5, 0], [0.34, 0.25], [0.28, 1.2], [0.25, 3.6], [0, 3.6]], kit.surface('bark', [3, 3]), [-2, 0, 0]))
const lawn = (kit) => group(box(16, 0.3, 10, kit.surface('grass', [8, 5]), [0, -0.15, 0]), many(700, new THREE.ConeGeometry(0.014, 0.16, 3), kit.plain('#6c9440', { roughness: 0.9 }), (_, next) => [[(next() - 0.5) * 9, 0.06, (next() - 0.5) * 6], [(next() - 0.5) * 0.5, 0, (next() - 0.5) * 0.5], 0.6 + next()]))
export function layering(kit, { done }) {
  const has = (id) => done.includes(id), free = has('cutoff'), all = group(lawn(kit), trunk(kit))
  const crown = group(); for (let index = 0; index < 44; index++) { const holder = group(flatLeaf(kit, 1.1, 0.1, undefined, index % 2 ? 0.3 : 0.7)); holder.position.set(-2, 2.6 + (index % 7) * 0.14, 0); holder.rotation.y = index * 2.4; crown.add(holder) } all.add(crown)
  const bark = stem(kit)
  const ball3 = () => group(ball(0.27, kit.surface('darksoil', [2, 2]), [0, 0, 0], [1.35, 1, 1]))
  const leaves = (at) => { const some = group(); at.forEach(([x, y, z], index) => some.add(put(group(flatLeaf(kit, 0.75, index % 3 ? 0.15 : 0.6, undefined, 0.6)), [x, y, z], [0, [-1.1, 0.9, -0.3][index % 3], 0]))); return some }
  if (free) {
    all.add(limb([-1.85, 1.45, 0], [-1.35, 1.5, 0], 0.085, 0.075, bark), tube(0.07, 0.07, 0.02, kit.plain('#ead9ae'), [-1.28, 1.51, 0]).rotateZ(Math.PI / 2))
    const pit = group(box(1.5, 0.05, 1.2, kit.surface('darksoil', [2, 2]), [0, 0.02, 0]), put(plant(kit, { height: 1.7, r: 0.065, stem: bark, leaves: 10, from: 0.35, size: 0.6 }), [0, 0.2, 0]), put(ball3(), [0, 0.22, 0]), put(roots(kit, { count: 16, length: 0.4, colour: '#f4ead0' }), [0, 0.42, 0]))
    all.add(step('cutoff', put(pit, [1.1, 0, 0.5]), 0.7))
    return all
  }
  all.add(cable([[-1.9, 1.35, 0], [-0.8, 1.5, 0], [0.4, 1.52, 0], [1.9, 1.75, 0]], 0.075, has('choose') ? bark : kit.surface('bark', [1, 4], '#9a9a90')), leaves([[0.75, 1.58, 0], [0.9, 1.6, 0], [1.1, 1.63, 0], [1.3, 1.66, 0], [1.5, 1.7, 0], [1.7, 1.73, 0], [1.9, 1.75, 0]]))
  const at = [-0.35, 1.52, 0]
  if (has('choose') && !has('ring')) { const tag = put(group(sign('Chọn', { width: 0.5, height: 0.22, back: '#fde047' })), [0.35, 1.2, 0.12]); all.add(step('choose', group(tag, cable([[0.35, 1.52, 0.09], [0.35, 1.4, 0.13], [0.35, 1.3, 0.12]], 0.008, kit.plain('#dc2626'))), 0.3)) }
  if (has('ring')) all.add(step('ring', put(tube(0.079, 0.079, 0.34, kit.plain(has('dip') ? '#d678b4' : '#f1e4bb', { roughness: has('dip') ? 0.2 : 0.55 })), at, [0, 0, Math.PI / 2]), 0))
  if (has('soil')) all.add(step('soil', put(ball3(), at), 0.5))
  if (has('wrap')) all.add(step('wrap', group(put(ball(0.31, kit.glass('#e6f3fa', 0.4)), at, [0, 0, 0]), ...[-0.42, 0.42].map((x) => tube(0.1, 0.1, 0.07, kit.plain('#dc2626'), [at[0] + x, at[1], 0]).rotateZ(Math.PI / 2)), ...[-0.42, 0.42].map((x) => put(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 20, 1, true), kit.glass('#e6f3fa', 0.45)), [at[0] + x * 1.28, at[1], 0], [0, 0, x < 0 ? -Math.PI / 2 : Math.PI / 2]))), 0))
  return all
}

/** A block of ground with a pit in it, cut open at the front. `pit` is its outline from the left edge to the right. */
function cutaway(kit, pit, { top = 'grass', depth = 2, deep = -3.4, inner = 'soil', open = true } = {}) {
  const outline = [[-6, 0], ...(open ? pit : []), [6, 0], [6, deep], [-6, deep]]
  const front = slab(outline, depth, kit.surface(inner, [0.5, 0.5]), [0, 0, -depth / 2]), back = box(12, -deep, 2.2, kit.surface(inner, [6, 1.7]), [0, deep / 2, -depth / 2 - 1.1])
  const [left, right] = [pit[0][0], pit.at(-1)[0]], cover = kit.surface(top, [4, 2])
  return group(front, back, box(6 + left, 0.05, depth, cover, [(left - 6) / 2, 0.025, 0]), box(6 - right, 0.05, depth, cover, [(6 + right) / 2, 0.025, 0]), box(12, 0.05, 2.2, cover, [0, 0.025, -depth / 2 - 1.1]),
    top === 'grass' && many(800, new THREE.ConeGeometry(0.013, 0.17, 3), kit.plain('#6c9440', { roughness: 0.9 }), (_, next) => { const x = (next() - 0.5) * 10, z = next() * (depth / 2 + 2.9) - depth / 2 - 2, inside = open && x > left - 0.05 && x < right + 0.05 && z > -depth / 2 - 0.05; return [[x, 0.1, z], [(next() - 0.5) * 0.5, 0, (next() - 0.5) * 0.5], inside || z > depth / 2 ? 0 : 0.6 + next()] }))
}
const clods = (kit, kind, count, [x1, x2], y, seed) => grains(count, 0.055, kit.surface(kind), (_, next) => [[x1 + next() * (x2 - x1), y + next() * 0.05, next() * 1.7 - 0.85], [next(), next(), 0], 0.5 + next()], seed)

export function forest(kit, { done, bare }) {
  const has = (id) => done.includes(id), planted = has('put'), open = bare ? has('hole') : true
  const all = cutaway(kit, [[-0.95, 0], [-0.8, -1.55], [0.8, -1.55], [0.95, 0]].map(([x, y]) => (open ? [x, y] : [x * 0.01, 0])), { open })
  // The bedded soil of a prepared pit leaves only a hole for the root ball
  if (!bare) {
    const fill = has('hole') ? [[-0.94, -0.06], [-0.42, -0.06], [-0.4, -1.15], [0.4, -1.15], [0.42, -0.06], [0.94, -0.06], [0.8, -1.54], [-0.8, -1.54]] : [[-0.94, -0.06], [0.94, -0.06], [0.8, -1.54], [-0.8, -1.54]]
    all.add(slab(fill, 1.96, kit.surface('darksoil', [0.6, 0.6]), [0, 0, -0.98]), clods(kit, 'darksoil', 70, [-0.9, has('hole') ? -0.46 : 0], -0.06, 3), clods(kit, 'darksoil', 70, [has('hole') ? 0.46 : 0, 0.9], -0.06, 5))
  }
  const tree = group(plant(kit, { height: 1.5, r: 0.045, stem: kit.surface('bark', [1, 4]), leaves: 12, from: 0.3, size: 0.6 }))
  if (bare) tree.add(roots(kit, { count: 16, length: 1, r: 0.022, colour: '#8a6238' }))
  else {
    const opened = has('bag')
    tree.add(tube(0.33, 0.27, 0.86, opened ? kit.surface('soil', [3, 2]) : kit.gloss('#15171b', { roughness: 0.45 }), [0, -0.44, 0]))
    if (opened) tree.add(many(36, new THREE.CylinderGeometry(0.01, 0.006, 0.4, 6), kit.plain('#e7d7b0', { roughness: 0.9 }), (_, next) => { const a = next() * 6.28; return [[Math.cos(a) * 0.315, -0.2 - next() * 0.5, Math.sin(a) * 0.315], [next() * 0.5, 0, (next() - 0.5) * 1.2]] }))
    else tree.add(tube(0.35, 0.33, 0.05, kit.gloss('#15171b'), [0, -0.02, 0]))
  }
  all.add(planted ? step('put', put(tree, [0, bare ? -0.1 : -0.22, 0]), 1.3) : put(tree, [-1.9, bare ? 1.05 : 0.93, 0.3], [0, 0, 0]))
  if (!bare && has('bag') && !planted) all.add(step('bag', put(box(0.8, 0.02, 0.5, kit.gloss('#15171b'), [0, 0, 0], 0.01), [-2.5, 0.07, 0.75], [0, 0.5, 0.05]), 0.3))
  const sides = (from, to) => [-1, 1].map((side) => slab([[side * 0.42, to], [side * 0.3, to], [side * 0.27, from], [side * 0.4, from]], 1.9, kit.surface('darksoil', [0.7, 0.7], '#e0bd93'), [0, 0, -0.97]))
  if (!bare && has('press1')) all.add(step('press1', group(sides(-1.14, -0.62)), 0.6))
  if (!bare && has('press2')) all.add(step('press2', group(sides(-0.62, -0.06)), 0.6))
  if (bare && has('press1')) {
    // Two halves behind and beside the stem; the front stays open so the roots can be seen
    const firm = has('press2'), surface = firm ? -0.1 : 0.06
    all.add(step(firm ? 'press2' : 'press1', group(slab([[-0.94, surface], [0.94, surface], [0.8, -1.54], [-0.8, -1.54]], 0.95, kit.surface(firm ? 'darksoil' : 'soil', [0.6, 0.6]), [0, 0, -0.98]), clods(kit, firm ? 'darksoil' : 'soil', firm ? 50 : 160, [-0.85, 0.85], surface, 8)), 0.5))
  }
  if (has('mound')) all.add(step('mound', group(ball(0.9, kit.surface('darksoil', [3, 2]), [0, -0.05, -0.05], [1.05, 0.36, 0.9]), clods(kit, 'darksoil', 120, [-0.8, 0.8], 0.1, 9)), 0.6))
  return all
}

const carp = (kit, colour = '#c9792b', size = 1) => {
  const skin = kit.gloss(colour, { roughness: 0.3 }), tail = slab([[0, 0], [0.24, 0.17], [0.17, 0], [0.24, -0.17]], 0.012, skin, [0.24, 0, 0])
  return put(group(ball(0.28, skin, [0, 0, 0], [1, 0.5, 0.3]), tail, slab([[-0.1, 0.1], [0.02, 0.22], [0.14, 0.09]], 0.012, skin), ...[-1, 1].map((side) => ball(0.022, kit.gloss('#111111'), [-0.19, 0.03, side * 0.06]))), [0, 0, 0], [0, 0, 0], size)
}
/** Lets a fish swim to and fro around its place. */
const swim = (fish, [x, y, z], reach = 0.5, speed = 0.5, shift = 0) => {
  const all = group(fish); all.position.set(x, y, z)
  all.userData.tick = (time) => { const t = time * speed + shift; fish.position.set(Math.sin(t) * reach, Math.sin(t * 1.7) * 0.05, 0); fish.rotation.y = (Math.cos(t) > 0 ? Math.PI : 0) + Math.sin(time * 6 + shift) * 0.14 }
  all.userData.tick(0)
  return all
}
export function pond(kit, { done, filled }) {
  const has = (id) => done.includes(id), clean = filled || has('fill'), water = clean || !has('drain')
  const all = cutaway(kit, [[-2.7, 0], [-1.9, -1.6], [1.9, -1.6], [2.7, 0]], { inner: 'clay', depth: 2.2 })
  if (!filled && !has('mud')) all.add(slab([[-2, -1.38], [2, -1.38], [1.9, -1.59], [-1.9, -1.59]], 2.16, kit.surface('mud', [0.5, 0.5]), [0, 0, -1.08]))
  if (!filled && !has('catch')) [[-0.9, 0.4], [0.3, 0.1], [1.1, 0.6]].forEach(([x, z], index) => all.add(has('drain') ? put(carp(kit, '#9a7b52'), [x, -1.32, z], [Math.PI / 2 - 0.25, 0, index]) : swim(carp(kit, '#9a7b52'), [x, -0.85, z], 0.4, 0.5, index * 2)))
  if (!filled && has('lime') && !has('fill')) all.add(step('lime', group(grains(900, 0.028, kit.plain('#ffffff', { roughness: 1 }), (_, next) => { const x = (next() - 0.5) * 4.6, rise = Math.max(0, Math.abs(x) - 1.88) * 2; return [[x, -1.585 + rise, next() * 2.1 - 1.05], [next(), next(), 0], 0.5 + next()] })), 0.7))
  if (!filled && has('sun') && !has('fill')) {
    const dark = kit.plain('#6b4f2e', { roughness: 1 })
    const cracks = many(70, new THREE.BoxGeometry(0.34, 0.012, 0.018), dark, (_, next) => [[(next() - 0.5) * 3.6, -1.592, next() * 2 - 1], [0, next() * 3.1, 0], 0.6 + next() * 0.6], 12)
    all.add(step('sun', group(cracks), 0)); const heat = new THREE.DirectionalLight('#ffd27a', 1.6); heat.position.set(3, 6, 2); all.add(heat)
  }
  if (water) {
    const tint = clean ? '#1b86b4' : '#5d6e2c', body = slab([[-2.5, -0.42], [2.5, -0.42], [1.9, -1.59], [-1.9, -1.59]], 2.14, kit.water(tint, clean ? 0.3 : 0.6), [0, 0, -1.07])
    const ripples = new THREE.PlaneGeometry(5, 2.14, 28, 10); ripples.rotateX(-Math.PI / 2)
    const top = new THREE.Mesh(ripples, kit.water(clean ? '#4fb0d2' : '#77853f', clean ? 0.34 : 0.5)); top.position.y = -0.41
    top.userData.tick = (time) => { const at = ripples.attributes.position; for (let index = 0; index < at.count; index++) at.setY(index, 0.018 * Math.sin(at.getX(index) * 4 + time * 1.6) + 0.014 * Math.sin(at.getZ(index) * 6 - time * 1.2)); at.needsUpdate = true; ripples.computeVertexNormals() }
    top.userData.tick(0)
    all.add(step('fill', group(body, top), 0))
  }
  if (filled) {
    if (has('swim')) [[-1.1, -0.9, 0.3], [0, -1.15, 0.5], [1, -0.8, 0.2], [0.4, -0.75, -0.3], [-0.5, -1.2, -0.2]].forEach((at, index) => all.add(swim(carp(kit, '#e0560a', 0.75), at, 0.45, 0.6, index * 1.7)))
    else {
      const down = has('float'), bag = group(ball(0.62, kit.glass('#eef8fc', 0.3), [0, 0, 0], [1, 0.95, 0.75]), ball(0.56, kit.water('#9ed6ea', 0.35), [0, -0.08, 0], [1, 0.75, 0.75]))
      const open = has('open'), neck = new THREE.Mesh(new THREE.CylinderGeometry(open ? 0.42 : 0.2, open ? 0.3 : 0.07, 0.34, 28, 1, true), kit.glass('#eef8fc', 0.45)); neck.position.y = open ? 0.62 : 0.72; bag.add(neck)
      if (!open) bag.add(put(new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.025, 10, 24), kit.plain('#dc2626')), [0, 0.57, 0], [Math.PI / 2, 0, 0]))
      ;[[-0.1, 0, 0.1], [0.12, -0.17, 0], [0, -0.3, 0.12]].forEach((at, index) => bag.add(swim(carp(kit, '#e0560a', 0.55), at, 0.1, 0.9, index * 2)))
      all.add(down ? step('float', put(bag, [0, -0.5, 0.3]), 1.2) : put(bag, [0, 0.95, 0.3]))
      if (open) all.add(drops(kit, 14, [0, 0.25, 0.3], 0.3, 0.035))
    }
  }
  return all
}

export function branches(kit, { choice }) {
  const all = table(kit)
  ;[['young', 'A'], ['ripe', 'B'], ['old', 'C'], ['sick', 'D']].forEach(([id, name], index) => {
    const look = { young: { r: 0.03, stem: kit.plain('#a4cf6a', { roughness: 0.5 }), tint: '#dcf7b0', bend: 0.22, leaves: 7 }, ripe: { r: 0.06, stem: stem(kit), leaves: 9, bend: 0.03 }, old: { r: 0.12, stem: kit.surface('bark', [2, 3], '#b5a79a'), leaves: 7, bend: 0.02, tint: '#b9c48e' }, sick: { r: 0.06, stem: stem(kit), leaves: 8, bend: 0.05, tint: '#e6cf6a', spots: kit.plain('#3b2416', { roughness: 0.9 }) } }[id]
    const twig = plant(kit, { height: 1.75, from: 0.35, size: 0.5, ...look })
    if (id === 'ripe') twig.add(many(5, new THREE.SphereGeometry(0.045, 14, 10), kit.plain('#d5e59a'), (at) => [[Math.cos(at * 2.4) * 0.06, 0.35 + at * 0.26, Math.sin(at * 2.4) * 0.06], [0, 0, 0], [1, 1.5, 1]]))
    const jar = group(turned([[0, 0.02], [0.24, 0.02], [0.25, 0.55], [0.27, 0.55], [0.27, 0], [0, 0]], kit.glass()), tube(0.24, 0.23, 0.32, kit.water('#a9d8ea', 0.4), [0, 0.19, 0]), put(twig, [0, 0.06, 0]), put(sign(name, { width: 0.34, height: 0.3, size: 110, back: choice === id ? '#fde047' : '#ffffff' }), [0, 0.28, 0.3]))
    const spot = put(jar, [-2.1 + index * 1.4, choice === id ? 0.14 : 0, choice === id ? 0.35 : 0])
    if (choice === id) spot.add(tube(0.5, 0.52, 0.12, kit.gloss('#1d4ed8'), [0, -0.07, 0]))
    all.add(spot)
  })
  return all
}

export function aquarium(kit, { tank, fish, filter }) {
  const all = table(kit), size = { small: [1.7, 1.05, 1], medium: [2.5, 1.35, 1.15], large: [3.6, 1.75, 1.3] }[tank]
  if (!size) { all.add(put(sign('Chọn bể và cá', { width: 2.2, height: 0.6, size: 40 }), [0, 0.9, 0])); return all }
  const [w, h, d] = size
  all.add(box(w + 0.1, 0.06, d + 0.1, kit.plain('#1f2937'), [0, 0.03, 0], 0.01), box(w, h, d, kit.glass('#e6f5fb', 0.16), [0, h / 2 + 0.06, 0]), box(w - 0.06, h * 0.86, d - 0.06, kit.water('#8fd0e6', 0.3), [0, h * 0.43 + 0.07, 0]))
  all.add(grains(Math.round(w * 260), 0.024, kit.plain('#b79f74', { roughness: 0.9 }), (_, next) => [[(next() - 0.5) * (w - 0.1), 0.1 + next() * 0.08, (next() - 0.5) * (d - 0.1)], [next(), next(), 0], 0.6 + next()]))
  ;[-0.36, 0.3].forEach((x, index) => { const weed = plant(kit, { height: h * (0.62 - index * 0.14), r: 0.015, leaves: 16, from: 0.08, size: 0.24, tint: '#b6ef8a' }); all.add(put(weed, [x * w, 0.12, -d * 0.25])) })
  all.add(ball(0.17, kit.surface('concrete'), [w * 0.12, 0.17, -d * 0.1], [1.3, 0.7, 1]))
  ;[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => all.add(box(0.035, h, 0.035, kit.plain('#1f2937'), [x * w / 2, h / 2 + 0.06, z * d / 2])))
  const [count, colour, scale] = { guppy: [10, '#2f8fd6', 0.3], gold: [4, '#e8580a', 0.58], dragon: [1, '#b3261e', 1.9] }[fish] || [0]
  for (let index = 0; index < count; index++) all.add(swim(carp(kit, colour, tank === 'small' && fish === 'dragon' ? 1.5 : scale), [count === 1 ? 0 : ((index % 4) - 1.5) * w * 0.17, h * (count === 1 ? 0.5 : 0.28 + (index % 3) * 0.2), ((index % 3) - 1) * d * 0.2], fish === 'dragon' ? Math.max(0, w / 2 - 0.85) : w * 0.14, 0.5 + (index % 3) * 0.15, index * 1.9))
  if (filter && filter !== 'none') {
    const big = { mini: 0.7, hang: 1, box: 1.35 }[filter], x = w / 2 - 0.25
    all.add(box(0.3 * big, 0.42 * big, 0.22, kit.plain('#20252c', { roughness: 0.4 }), [x, h + 0.02, -d / 2 - 0.03], 0.03), tube(0.035, 0.035, h * 0.6, kit.glass('#cbd5e1', 0.6), [x, h * 0.6, -d / 2 + 0.12]), put(steam([0, 0, 0], { count: 10, rise: h * 0.75, spread: 0.12, size: 0.09, opacity: 0.9 }), [x - 0.15, 0.15, -d * 0.2]))
  }
  return all
}

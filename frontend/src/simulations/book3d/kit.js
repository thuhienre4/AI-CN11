// Materials and shapes of the THCS lab scenes. Every texture is painted here in code, so nothing is downloaded.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function random(seed) {
  let state = seed
  return () => { state = (state * 16807) % 2147483647; return state / 2147483647 }
}

/** Smooth noise that repeats at the edges, 0 to 1. */
function noiseField(size, cellsX, cellsY, seed) {
  const next = random(seed)
  const grid = Array.from({ length: cellsX * cellsY }, next)
  const at = (x, y) => grid[((y + cellsY) % cellsY) * cellsX + ((x + cellsX) % cellsX)]
  const ease = (value) => value * value * (3 - 2 * value)
  return (px, py) => {
    const x = (px / size) * cellsX, y = (py / size) * cellsY
    const [cx, cy] = [Math.floor(x), Math.floor(y)]
    const [fx, fy] = [ease(x - cx), ease(y - cy)]
    return (at(cx, cy) * (1 - fx) + at(cx + 1, cy) * fx) * (1 - fy) + (at(cx, cy + 1) * (1 - fx) + at(cx + 1, cy + 1) * fx) * fy
  }
}

const SIZE = 256
/** Paints a colour map and a height map in one pass: `paint(x, y)` gives [red, green, blue, height 0..1]. */
function paintCanvases(paint) {
  const pair = [0, 1].map(() => { const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; const context = canvas.getContext('2d'); return { canvas, context, image: context.createImageData(SIZE, SIZE) } })
  const [colour, height] = pair.map(({ image }) => image.data)
  for (let y = 0, at = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++, at += 4) {
    const [r, g, b, h] = paint(x, y)
    colour[at] = r; colour[at + 1] = g; colour[at + 2] = b
    height[at] = height[at + 1] = height[at + 2] = h * 255
    colour[at + 3] = height[at + 3] = 255
  }
  return pair.map(({ canvas, context, image }) => { context.putImageData(image, 0, 0); return canvas })
}
// Painting is the slow part, so each surface is painted once for the whole visit
const painted = new Map()
function textures(name) {
  if (!painted.has(name)) painted.set(name, paintCanvases(PAINTS[name]()))
  return painted.get(name).map((canvas, index) => {
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.anisotropy = 4
    if (!index) texture.colorSpace = THREE.SRGBColorSpace
    return texture
  })
}
const blend = (from, to, amount) => from.map((value, index) => value + (to[index] - value) * amount)
/** Layers of noise added up once into a table, each layer half as strong as the one before. */
function mixed(seed, scales) {
  const table = new Float32Array(SIZE * SIZE), total = scales.reduce((sum, _, index) => sum + 0.5 ** index, 0)
  scales.forEach(([x, y], index) => {
    const field = noiseField(SIZE, x, y, seed + index * 97), weight = 0.5 ** index / total
    for (let py = 0, at = 0; py < SIZE; py++) for (let px = 0; px < SIZE; px++, at++) table[at] += field(px, py) * weight
  })
  return (x, y) => table[y * SIZE + x]
}

const PAINTS = {
  planks: () => { const n = mixed(13, [[2, 40], [5, 90], [9, 128]]), tone = Array.from({ length: 4 }, random(19)); return (x, y) => { const row = Math.floor(y / 64), seam = y % 64 < 2, v = n((x + row * 90) % SIZE, y); return seam ? [70, 42, 22, 0] : [...blend([134, 86, 48], [200, 148, 96], v * 0.75 + tone[row] * 0.25), 0.6 + v * 0.4] } },
  wood: () => { const n = mixed(11, [[2, 30], [5, 80], [9, 128]]); return (x, y) => { const v = n(x, y); return [...blend([112, 66, 32], [205, 150, 92], v), v] } },
  darkwood: () => { const n = mixed(17, [[40, 2], [100, 5]]); return (x, y) => { const v = n(x, y); return [...blend([62, 34, 18], [128, 76, 40], v), v] } },
  bark: () => { const n = mixed(23, [[22, 5], [48, 12], [96, 30]]); return (x, y) => { const v = n(x, y); return [...blend([58, 40, 26], [150, 116, 82], v), v] } },
  soil: () => { const n = mixed(31, [[8, 8], [32, 32], [110, 110]]); return (x, y) => { const v = n(x, y); return [...blend([66, 40, 22], [152, 104, 64], v), v] } },
  darksoil: () => { const n = mixed(37, [[10, 10], [40, 40], [120, 120]]); return (x, y) => { const v = n(x, y); return [...blend([30, 18, 10], [92, 60, 36], v), v] } },
  mud: () => { const n = mixed(41, [[5, 5], [18, 18]]); return (x, y) => { const v = n(x, y); return [...blend([26, 22, 16], [74, 62, 44], v), v] } },
  clay: () => { const n = mixed(43, [[7, 7], [30, 30], [90, 90]]); return (x, y) => { const v = n(x, y); return [...blend([146, 112, 74], [205, 172, 126], v), v] } },
  concrete: () => { const n = mixed(47, [[6, 6], [30, 30], [120, 120]]); return (x, y) => { const v = n(x, y); return [...blend([126, 126, 122], [186, 184, 178], v), v] } },
  plaster: () => { const n = mixed(53, [[8, 8], [90, 90]]); return (x, y) => { const v = n(x, y); return [...blend([238, 218, 168], [250, 236, 196], v), 0.4 + v * 0.4] } },
  grass: () => { const n = mixed(59, [[6, 6], [60, 60], [128, 128]]); return (x, y) => { const v = n(x, y); return [...blend([44, 82, 26], [126, 158, 62], v), v] } },
  cloth: () => { const n = mixed(61, [[12, 12]]); return (x, y) => { const v = 0.72 + 0.14 * ((x >> 1) % 2) + 0.14 * ((y >> 1) % 2) - 0.1 * n(x, y); return [255 * v, 255 * v, 255 * v, v] } },
  brushed: () => { const n = mixed(67, [[3, 128], [8, 128]]); return (x, y) => { const v = n(x, y); return [...blend([176, 180, 186], [226, 229, 233], v), v] } },
  brick: () => {
    const n = mixed(71, [[40, 40], [110, 110]]), tone = random(73), tones = Array.from({ length: 64 }, tone)
    return (x, y) => {
      const row = Math.floor(y / 32), shift = row % 2 ? 32 : 0, across = (x + shift) % 64, down = y % 32, v = n(x, y)
      if (across < 4 || down < 4) return [...blend([150, 146, 138], [192, 188, 178], v), 0.15 * v]
      return [...blend([142, 58, 36], [204, 102, 66], v * 0.6 + tones[(row * 7 + Math.floor(((x + shift) % SIZE) / 64)) % 64] * 0.4), 0.7 + v * 0.3]
    }
  },
  rooftile: () => { const n = mixed(79, [[12, 12], [80, 80]]); return (x, y) => { const row = y % 64, wave = Math.sin(((x % 32) / 32) * Math.PI), v = n(x, y), dark = row < 7 ? 0.45 : 1; return [...blend([112, 38, 24], [192, 84, 54], v * 0.5 + wave * 0.5).map((c) => c * dark), wave * dark] } },
  floortile: () => { const n = mixed(83, [[5, 5], [20, 20]]); return (x, y) => { const joint = x % 128 < 4 || y % 128 < 4, v = n(x, y); return joint ? [120, 116, 108, 0.1] : [...blend([206, 196, 178], [240, 234, 222], v), 0.9] } },
  leaf: () => { const n = mixed(89, [[10, 10], [50, 50]]); return (x, y) => { const mid = Math.abs(y - 128), vein = mid < 4 || Math.abs(((x * 1.1 + mid * 0.9) % 40) - 20) < 1.6, v = n(x, y); return [...blend([42, 104, 30], [104, 164, 58], v * 0.7 + (vein ? 0.5 : 0)), vein ? 0.9 : v * 0.5] } },
  cucumber: () => { const n = mixed(97, [[26, 3], [60, 60]]); return (x, y) => { const v = n(x, y); return [...blend([22, 66, 20], [112, 156, 66], v), v] } },
  applered: () => { const n = mixed(101, [[40, 3], [90, 30]]); return (x, y) => { const v = n(x, y); return [...blend([156, 16, 20], [206, 62, 40], v * v), v] } },
  pineapple: () => { const n = mixed(103, [[30, 30]]); return (x, y) => { const u = (x + y) % 32, w = (x - y + 512) % 32, edge = Math.min(u, w, 32 - u, 32 - w), v = n(x, y); return [...blend([92, 58, 18], [214, 150, 46], Math.min(1, edge / 9) * (0.7 + 0.3 * v)), Math.min(1, edge / 10)] } },
}
const BUMP = { planks: 0.8, wood: 0.5, darkwood: 0.6, bark: 5, soil: 5, darksoil: 6, mud: 2, clay: 3, concrete: 1.5, plaster: 0.8, grass: 4, cloth: 1.2, brushed: 0.15, brick: 4, rooftile: 7, floortile: 1, leaf: 1.5, cucumber: 2, applered: 0.1, pineapple: 7 }
const ROUGH = { planks: 0.5, wood: 0.55, darkwood: 0.5, floortile: 0.18, brushed: 0.32, leaf: 0.5, mud: 0.4, applered: 0.22, cucumber: 0.45, brick: 0.9 }

/** One set of materials for one canvas. `dispose` frees them with the canvas. */
export function makeMaterials() {
  const made = new Map()
  const keep = (key, make) => { if (!made.has(key)) { const material = make(); if (material.isMaterial) material.envMapIntensity = material.metalness > 0.5 ? 0.85 : material.clearcoat ? 0.5 : 0.32; made.set(key, material) } return made.get(key) }
  return {
    /** A painted surface: `repeat` of the texture, `tint` multiplies its colour. */
    surface(name, repeat = [1, 1], tint = '#ffffff') {
      return keep(`${name}|${repeat}|${tint}`, () => {
        const [map, bumpMap] = keep(`texture|${name}`, () => textures(name)).map((texture) => { const copy = texture.clone(); copy.repeat.set(...repeat); return copy })
        return new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: BUMP[name], roughness: ROUGH[name] ?? 0.92, metalness: name === 'brushed' ? 0.95 : 0, color: tint, side: name === 'leaf' ? THREE.DoubleSide : THREE.FrontSide })
      })
    },
    plain: (color, options = {}) => keep(`plain|${color}|${JSON.stringify(options)}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...options })),
    metal: (color = '#c9ced4', roughness = 0.28) => keep(`metal|${color}|${roughness}`, () => new THREE.MeshStandardMaterial({ color, roughness, metalness: 1 })),
    gloss: (color, options = {}) => keep(`gloss|${color}|${JSON.stringify(options)}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.12, ...options })),
    glass: (color = '#eaf6fb', opacity = 0.22) => keep(`glass|${color}|${opacity}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, transparent: true, opacity, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false })),
    water: (color = '#3d93b8', opacity = 0.62) => keep(`water|${color}|${opacity}`, () => new THREE.MeshStandardMaterial({ color, roughness: 0.12, transparent: true, opacity, depthWrite: false })),
    glow: (color, strength = 2) => keep(`glow|${color}|${strength}`, () => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: strength })),
    dispose() { made.forEach((material) => { if (!material.isMaterial) return; ['map', 'bumpMap'].forEach((key) => material[key]?.dispose()); material.dispose() }) },
  }
}

const v3 = (point) => new THREE.Vector3(...point)
const shown = (geometry, material, at = [0, 0, 0]) => {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...at)
  mesh.castShadow = !(material.transparent)
  mesh.receiveShadow = true
  return mesh
}
export const group = (...parts) => { const all = new THREE.Group(); parts.flat().forEach((part) => part && all.add(part)); return all }
/** Moves, turns and scales an object and gives it back. */
export const put = (object, at, turn = [0, 0, 0], size = 1) => { object.position.set(...at); object.rotation.set(...turn); object.scale.multiplyScalar(size); return object }
export const box = (w, h, d, material, at, round = 0) => shown(round ? new RoundedBoxGeometry(w, h, d, 4, Math.min(round, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), material, at)
export const tube = (top, bottom, h, material, at, open = false) => shown(new THREE.CylinderGeometry(top, bottom, h, 48, 1, open), material, at)
export const ball = (r, material, at, scale = [1, 1, 1]) => { const mesh = shown(new THREE.SphereGeometry(r, 40, 28), material, at); mesh.scale.set(...scale); return mesh }
export const ring = (r, thick, material, at, turn = [Math.PI / 2, 0, 0]) => { const mesh = shown(new THREE.TorusGeometry(r, thick, 14, 64), material, at); mesh.rotation.set(...turn); return mesh }
/** A turned shape from its outline [radius, height]. */
export function turned(outline, material, at) {
  // A point given twice keeps a corner crisp; without it the light bleeds round the rim
  const heading = (index) => Math.atan2(outline[index + 1][1] - outline[index][1], outline[index + 1][0] - outline[index][0])
  const points = outline.flatMap((point, index) => {
    const turn = index && index < outline.length - 1 ? Math.abs(Math.sin((heading(index) - heading(index - 1)) / 2)) : 0
    return turn > 0.34 ? [point, point] : [point]
  })
  return shown(new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), 64), material, at)
}
export const cable = (points, r, material) => shown(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(v3)), 60, r, 12), material)
/** A rounded limb between two points, thicker at one end. */
export function limb(from, to, r1, r2, material) {
  const a = v3(from), b = v3(to), along = b.clone().sub(a)
  const shaft = shown(new THREE.CylinderGeometry(r2, r1, along.length(), 24), material)
  shaft.position.copy(a.clone().add(b).multiplyScalar(0.5))
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize())
  return group(shaft, ball(r1, material, from), ball(r2, material, to))
}
/** A flat outline given a depth; texture coordinates are in scene units so one `repeat` fits all sizes. */
export function slab(outline, depth, material, at = [0, 0, 0], bevel = 0) {
  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)))
  return shown(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 24 }), material, at)
}

/** Many small copies of one shape, placed by `place(index, random)` → [position, rotation, scale]. */
export function many(count, geometry, material, place, seed = 7) {
  const next = random(seed), mesh = new THREE.InstancedMesh(geometry, material, count), dummy = new THREE.Object3D()
  for (let index = 0; index < count; index++) {
    const [at, turn = [0, 0, 0], size = 1] = place(index, next)
    dummy.position.set(...at); dummy.rotation.set(...turn)
    if (Array.isArray(size)) dummy.scale.set(...size); else dummy.scale.setScalar(size)
    dummy.updateMatrix(); mesh.setMatrixAt(index, dummy.matrix)
  }
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
export const grains = (count, r, material, place, seed) => many(count, new THREE.IcosahedronGeometry(r, 0), material, place, seed)

function leafShape() {
  const geometry = new THREE.PlaneGeometry(1, 0.46, 12, 6), at = geometry.attributes.position
  for (let index = 0; index < at.count; index++) {
    const t = at.getX(index) + 0.5, side = at.getY(index) / 0.23
    const wide = Math.sin(Math.PI * t ** 0.72) * (1 - 0.15 * t)
    at.setXYZ(index, t, 0.23 * side * wide, -0.28 * t * t + 0.1 * Math.abs(side) * wide + 0.02 * Math.sin(t * 16) * Math.abs(side))
  }
  geometry.computeVertexNormals()
  return geometry
}
/** A leaf that starts at the origin and points along x. */
export const leaf = (kit, size = 0.5, tint) => { const mesh = shown(leafShape(), kit.surface('leaf', [1, 1], tint)); mesh.scale.setScalar(size); return mesh }
/** The same leaf lying flat, its tip raised by `pitch`, turned a little about its own length by `roll`. */
export const flatLeaf = (kit, size, pitch = 0.3, tint, roll = 0) => { const tilt = new THREE.Group(), blade = leaf(kit, size, tint); blade.rotation.x = -Math.PI / 2 + roll; tilt.add(blade); tilt.rotation.z = pitch; return tilt }
/** A stem from the ground up with leaves in a spiral between two heights. */
export function plant(kit, { height = 1.4, r = 0.035, stem, leaves = 8, from = 0.35, size = 0.5, bend = 0.06, tint, spots }) {
  const all = group(cable([[0, 0, 0], [bend, height * 0.35, 0], [-bend * 0.5, height * 0.7, bend], [0, height, 0]], r, stem || kit.plain('#5f7d35', { roughness: 0.75 })))
  for (let index = 0; index < leaves; index++) {
    const t = from + (1 - from) * (index / Math.max(1, leaves - 1)), holder = new THREE.Group(), blade = flatLeaf(kit, size * (1.25 - 0.45 * t), 0.35 + 0.45 * t, tint, index % 2 ? 0.45 : 0.75)
    if (spots) blade.children[0].add(grains(9, 0.05, spots, (_, next) => [[0.2 + next() * 0.6, (next() - 0.5) * 0.26, -0.04 - next() * 0.06], [0, 0, 0], [1, 1, 0.5]], 5 + index))
    holder.add(blade); holder.position.y = height * t; holder.rotation.y = index * 2.4
    all.add(holder)
  }
  return all
}
export function roots(kit, { count = 9, length = 0.6, r = 0.012, seed = 5, colour = '#d9c8a4' }) {
  const next = random(seed), all = new THREE.Group()
  for (let index = 0; index < count; index++) {
    const angle = (index / count) * Math.PI * 2 + next(), out = (0.2 + 0.5 * next()) * length, down = (0.6 + 0.4 * next()) * length
    all.add(cable([[0, 0, 0], [Math.cos(angle) * out * 0.5, -down * 0.35, Math.sin(angle) * out * 0.5], [Math.cos(angle + 0.4) * out, -down, Math.sin(angle + 0.4) * out]], r, kit.plain(colour, { roughness: 0.9 })))
  }
  return all
}

/** Marks a material that belongs to one object and goes with it; the kit frees all others. */
const own = (material) => { material.userData.own = true; return material }

/** Soft puffs that rise and fade. */
export function steam(at, { count = 9, rise = 1.3, spread = 0.25, size = 0.5, opacity = 0.34 } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 64
  const context = canvas.getContext('2d'), shade = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  shade.addColorStop(0, 'rgba(255,255,255,1)'); shade.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = shade; context.fillRect(0, 0, 64, 64)
  const map = new THREE.CanvasTexture(canvas), all = new THREE.Group(), next = random(3)
  const puffs = Array.from({ length: count }, (_, index) => {
    const sprite = new THREE.Sprite(own(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false }))); all.add(sprite)
    return { sprite, shift: index / count, side: (next() - 0.5) * spread, deep: (next() - 0.5) * spread }
  })
  all.position.set(...at)
  all.userData.tick = (time) => puffs.forEach(({ sprite, shift, side, deep }) => {
    const t = (time * 0.28 + shift) % 1
    sprite.position.set(side + Math.sin(t * 5 + shift * 9) * 0.09, t * rise, deep); sprite.scale.setScalar(size * (0.35 + t)); sprite.material.opacity = opacity * Math.sin(Math.PI * t)
  })
  all.userData.tick(0)
  return all
}

/** Words drawn on a small board, for displays, labels and tags. */
export function sign(text, { width = 1, height = 0.4, color = '#0f172a', back = '#ffffff', glow = false, size = 62 } = {}) {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = Math.round((512 * height) / width)
  const context = canvas.getContext('2d')
  context.fillStyle = back; context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = color; context.font = `700 ${size * 2}px system-ui, sans-serif`; context.textAlign = 'center'; context.textBaseline = 'middle'
  context.fillText(text, 256, canvas.height / 2, 490)
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace
  const Kind = glow ? THREE.MeshBasicMaterial : THREE.MeshStandardMaterial
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), own(new Kind({ map })))
}
/** Marks an object as the result of a step: it drops into place when that step has just been done. */
export const step = (id, object, drop = 0.6) => { object.userData.step = id; object.userData.drop = drop; return object }
export { THREE }

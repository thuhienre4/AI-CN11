// Orthographic, section and isometric views computed from a solid made of unit cubes.
// Axes: x = length (left to right), y = width (0 is nearest the front viewer), z = height.
// First-angle layout as in the grade 10 textbook: top view below, left view to the right.

export const VIEWS = [
  { id: 'front', label: 'Hình chiếu đứng' },
  { id: 'top', label: 'Hình chiếu bằng' },
  { id: 'left', label: 'Hình chiếu cạnh' },
]

/** A solid is a box `size` = [length, width, height] with boxes [x0, x1, y0, y1, z0, z1] removed. */
export function makeSolid({ size, cuts = [] }) {
  const [length, width, height] = size
  const has = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < length && y < width && z < height
    && !cuts.some(([x0, x1, y0, y1, z0, z1]) => x >= x0 && x < x1 && y >= y0 && y < y1 && z >= z0 && z < z1)
  return { size, has }
}

const mirrorCut = (cut, axis, extent) => cut.map((value, index) => {
  if (index === axis * 2) return extent - cut[index + 1]
  if (index === axis * 2 + 1) return extent - cut[index - 1]
  return value
})

export const mirrorShape = (shape, axis) => ({
  size: shape.size,
  cuts: (shape.cuts || []).map((cut) => mirrorCut(cut, axis, shape.size[axis])),
})

/** The same shape turned half a turn, to look at it from the back. */
export const turnShape = (shape) => mirrorShape(mirrorShape(shape, 0), 1)

// Each projection reads the solid as at(u, v, depth); depth 0 is nearest the viewer.
function projection(solid, view, cutAt = 0) {
  const [length, width, height] = solid.size
  if (view === 'front') return { cols: length, rows: height, depth: width, at: (u, v, d) => d >= cutAt && solid.has(u, d, v) }
  if (view === 'top') return { cols: length, rows: width, depth: height, at: (u, v, d) => solid.has(u, v, height - 1 - d) }
  return { cols: width, rows: height, depth: length, at: (u, v, d) => solid.has(d, width - 1 - u, v) }
}

export const viewSize = (shape, view) => {
  const [length, width, height] = shape.size
  if (view === 'front') return { cols: length, rows: height }
  if (view === 'top') return { cols: length, rows: width }
  return { cols: width, rows: height }
}

export const segmentKey = (direction, u, v) => `${direction}:${u}:${v}`

// Four cubes meet along a line; it is a real edge unless they are flush.
const isEdge = (a, b, c, d) => {
  const count = a + b + c + d
  return count === 1 || count === 3 || (count === 2 && a === d)
}

function segmentType({ at, depth }, cellA, cellB) {
  let blocked = false
  let found = null
  for (let plane = 0; plane <= depth; plane += 1) {
    const frontA = at(...cellA, plane - 1)
    const frontB = at(...cellB, plane - 1)
    if (frontA && frontB) blocked = true
    if (isEdge(frontA, frontB, at(...cellA, plane), at(...cellB, plane))) {
      if (!blocked) return 'visible'
      found = 'hidden'
    }
  }
  return found
}

function drawView(solid, view, cutAt = 0) {
  const spec = projection(solid, view, cutAt)
  const segments = {}
  for (let v = 0; v <= spec.rows; v += 1) {
    for (let u = 0; u <= spec.cols; u += 1) {
      const across = u < spec.cols && segmentType(spec, [u, v - 1], [u, v])
      const up = v < spec.rows && segmentType(spec, [u - 1, v], [u, v])
      if (across) segments[segmentKey('h', u, v)] = across
      if (up) segments[segmentKey('v', u, v)] = up
    }
  }
  return segments
}

/** { front, top, left }, each a map from unit segment to 'visible' or 'hidden'. */
export function threeViews(shape) {
  const solid = makeSolid(shape)
  return Object.fromEntries(VIEWS.map(({ id }) => [id, drawView(solid, id)]))
}

/** Full section on the plane y = cutAt seen from the front: visible lines and hatched cells. */
export function fullSection(shape, cutAt) {
  const solid = makeSolid(shape)
  const lines = Object.fromEntries(Object.entries(drawView(solid, 'front', cutAt)).filter(([, type]) => type === 'visible'))
  const hatch = {}
  for (let x = 0; x < shape.size[0]; x += 1) {
    for (let z = 0; z < shape.size[2]; z += 1) if (solid.has(x, cutAt, z)) hatch[`${x}:${z}`] = 'hatch'
  }
  return { lines, hatch }
}

/** Unit segments between two grid nodes, or null when they are not on one row or column. */
export function segmentsBetween(a, b) {
  if ((a.u === b.u) === (a.v === b.v)) return null
  const keys = []
  if (a.v === b.v) for (let u = Math.min(a.u, b.u); u < Math.max(a.u, b.u); u += 1) keys.push(segmentKey('h', u, a.v))
  else for (let v = Math.min(a.v, b.v); v < Math.max(a.v, b.v); v += 1) keys.push(segmentKey('v', a.u, v))
  return keys
}

/** Joins unit segments of one type into straight lines { type, u1, v1, u2, v2, keys }. */
export function joinLines(segments) {
  const seen = new Set()
  const lines = []
  const parsed = Object.keys(segments).map((key) => {
    const [direction, u, v] = key.split(':')
    return { key, direction, u: Number(u), v: Number(v) }
  }).sort((a, b) => a.u - b.u || a.v - b.v)
  parsed.forEach(({ key, direction, u, v }) => {
    if (seen.has(key)) return
    const type = segments[key]
    const [du, dv] = direction === 'h' ? [1, 0] : [0, 1]
    const keys = []
    let length = 0
    for (let next = key; segments[next] === type; next = segmentKey(direction, u + du * length, v + dv * length)) {
      keys.push(next)
      seen.add(next)
      length += 1
    }
    lines.push({ type, u1: u, v1: v, u2: u + du * length, v2: v + dv * length, keys })
  })
  return lines
}

/** Compares a drawing with the answer; every list holds unit segment (or cell) keys. */
export function compareDrawing(answer, drawn = {}) {
  const missing = Object.keys(answer).filter((key) => !drawn[key])
  const wrongType = Object.keys(answer).filter((key) => drawn[key] && drawn[key] !== answer[key])
  const extra = Object.keys(drawn).filter((key) => !answer[key])
  return { missing, wrongType, extra, correct: !missing.length && !wrongType.length && !extra.length }
}

/** A copy of the answer with three faults: a lost line, a wrong line type and a line too many. */
export function breakViews(answer) {
  const views = Object.fromEntries(Object.entries(answer).map(([id, segments]) => [id, { ...segments }]))
  const lines = Object.entries(answer).flatMap(([view, segments]) => joinLines(segments).map((line) => ({ ...line, view })))
  const lost = lines.find((line) => line.type === 'hidden') || lines[lines.length - 1]
  lost.keys.forEach((key) => { delete views[lost.view][key] })
  const others = lines.filter((line) => line !== lost)
  const swapped = others.find((line) => line.type === 'hidden') || others.find((line) => line.view === 'top') || others[0]
  swapped.keys.forEach((key) => { views[swapped.view][key] = swapped.type === 'hidden' ? 'visible' : 'hidden' })
  const spare = ['left', 'front', 'top'].flatMap((view) => {
    const cells = Object.keys(answer[view]).map((key) => key.split(':').slice(1).map(Number))
    const cols = Math.max(...cells.map(([u]) => u))
    const rows = Math.max(...cells.map(([, v]) => v))
    const free = []
    for (let v = 1; v < rows; v += 1) for (let u = 0; u < cols; u += 1) free.push({ view, key: segmentKey('h', u, v) })
    return free.filter(({ key }) => !answer[view][key])
  })[0]
  if (spare) views[spare.view][spare.key] = 'visible'
  return views
}

// Isometric picture seen from the front, the left and above. A lattice point is
// (x − y, x + y + 2z) in half units, so the picture can be compared exactly.
const isoPoint = (x, y, z) => [x - y, x + y + 2 * z]
const FACES = [
  { name: 'left', normal: [-1, 0, 0], corners: [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]] },
  { name: 'front', normal: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { name: 'top', normal: [0, 0, 1], corners: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
]

export function realEdge(has, from, to) {
  const axis = [0, 1, 2].find((index) => from[index] !== to[index])
  const base = from.map((value, index) => Math.min(value, to[index]))
  const [p, q] = [0, 1, 2].filter((index) => index !== axis)
  const cube = (dp, dq) => {
    const cell = [...base]
    cell[p] -= dp
    cell[q] -= dq
    return has(...cell)
  }
  return isEdge(cube(0, 0), cube(0, 1), cube(1, 0), cube(1, 1))
}

/** Faces in painting order: lattice `points` and `edges`, and the same in space as `corners` and `sides`. */
export function isometricFaces(shape) {
  const { size: [length, width, height], has } = makeSolid(shape)
  const faces = []
  for (let depth = length + width - 2; depth >= 1 - height; depth -= 1) {
    for (let x = 0; x < length; x += 1) {
      for (let y = 0; y < width; y += 1) {
        const z = x + y - depth
        if (!has(x, y, z)) continue
        FACES.forEach(({ name, normal, corners }) => {
          if (has(x + normal[0], y + normal[1], z + normal[2])) return
          const at = corners.map(([dx, dy, dz]) => [x + dx, y + dy, z + dz])
          faces.push({
            name,
            corners: at,
            points: at.map((point) => isoPoint(...point)),
            edges: at.map((point, index) => [point, at[(index + 1) % 4]])
              .filter(([from, to]) => realEdge(has, from, to))
              .map((edge) => edge.map((point) => isoPoint(...point))),
            sides: at.map((point, index) => [point, at[(index + 1) % 4]]).filter(([from, to]) => realEdge(has, from, to)),
          })
        })
      }
    }
  }
  return faces
}

/** What the eye sees in the isometric picture, as a comparable string. */
export function isometricSignature(shape) {
  const seen = {}
  isometricFaces(shape).forEach(({ name, points: [a, b, c, d], edges }) => {
    const near = ([p, q], [r, s]) => (Math.abs(p - r) === 1 && Math.abs(q - s) === 1) || (p === r && Math.abs(q - s) === 2)
    const triangles = near(a, c) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]
    triangles.forEach((triangle) => {
      const key = [0, 1].map((index) => triangle.reduce((sum, point) => sum + point[index], 0)).join(',')
      seen[key] = name + edges.filter((edge) => edge.every((point) => triangle.some((corner) => corner[0] === point[0] && corner[1] === point[1])))
        .map((edge) => edge.map(String).sort().join('-')).sort().join('|')
    })
  })
  return JSON.stringify(Object.entries(seen).sort(([a], [b]) => (a < b ? -1 : 1)))
}

export const viewsSignature = (shape) => JSON.stringify(Object.values(threeViews(shape)).map((view) => Object.entries(view).sort()))

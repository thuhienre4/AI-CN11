import * as THREE from 'three'
import { makeSolid, realEdge } from '../../utils/drawingGeometry'

const DIRECTIONS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
// Solid (x, y, z) is drawn at (x, z, −y): the front viewer looks along −Z
const toWorld = ([x, y, z]) => new THREE.Vector3(x, z, -y)

/** Mesh and real edges of a solid; `paint(normal, cell)` gives each face its base colour. */
export function solidGroup(shape, paint) {
  const { size: [length, width, height], has } = makeSolid(shape)
  const group = new THREE.Group()
  const quads = {}
  const edges = []
  for (let x = 0; x <= length; x += 1) for (let y = 0; y <= width; y += 1) for (let z = 0; z <= height; z += 1) {
    const at = [x, y, z]
    for (let axis = 0; axis < 3; axis += 1) {
      const to = at.map((value, index) => value + (index === axis ? 1 : 0))
      if (realEdge(has, at, to)) edges.push(toWorld(at), toWorld(to))
    }
    if (!has(x, y, z)) continue
    DIRECTIONS.forEach((normal) => {
      if (has(x + normal[0], y + normal[1], z + normal[2])) return
      const axis = normal.findIndex(Boolean)
      const [p, q] = [0, 1, 2].filter((index) => index !== axis)
      const corner = (dp, dq) => {
        const point = [...at]
        point[axis] += normal[axis] === 1 ? 1 : 0
        point[p] += dp
        point[q] += dq
        return toWorld(point)
      }
      const [a, b, c, d] = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)]
      ;(quads[paint(normal, at)] ||= []).push(a, b, c, a, c, d)
    })
  }
  const materials = Object.entries(quads).map(([colour, points]) => {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colour).lerp(new THREE.Color('#ffffff'), 0.5), side: THREE.DoubleSide, transparent: true,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    })
    group.add(new THREE.Mesh(new THREE.BufferGeometry().setFromPoints(points), material))
    return material
  })
  const ink = new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true })
  group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(edges), ink))
  return { group, materials: [...materials, ink] }
}

export const release = (root) => root.traverse((item) => {
  item.geometry?.dispose()
  item.material?.map?.dispose()
  item.material?.dispose()
})

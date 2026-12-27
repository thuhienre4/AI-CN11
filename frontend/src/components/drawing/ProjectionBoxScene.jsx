import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { BOX_VIEWS, VIEW_IDS } from '../../simulations/projectionBox'
import { joinLines, threeViews, viewSize } from '../../utils/drawingGeometry'
import { IsometricPicture } from './DrawingFigures'
import { release, solidGroup } from './solidMesh'

// In the first-angle box the planes stand behind, below and to the right of the solid; each panel is a flat sheet hinged on the front plane.
const GAP = 1
const faceColour = ([x, y, z]) => (y === -1 ? BOX_VIEWS.front.colour : z === 1 ? BOX_VIEWS.top.colour : x === -1 ? BOX_VIEWS.left.colour : '#64748b')

function textPlane(text, colour, width) {
  const canvas = document.createElement('canvas')
  canvas.width = 640
  canvas.height = 80
  const context = canvas.getContext('2d')
  context.fillStyle = colour
  context.font = 'bold 54px system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(text, 320, 42, 630)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.Mesh(new THREE.PlaneGeometry(width, width / 8), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
}

function lineBar(material, x1, y1, x2, y2, thick) {
  const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x2 - x1) + thick, Math.abs(y2 - y1) + thick, 0.02), material)
  bar.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0.03)
  return bar
}

/** One wall of the box as a flat sheet in its own XY plane, facing +Z when unfolded. */
function panel(shape, view, segments) {
  const { cols, rows } = viewSize(shape, view)
  const { colour, label } = BOX_VIEWS[view]
  const [width, height] = [cols + 2 * GAP, rows + 2 * GAP]
  const bottom = view === 'top' ? -height : 0
  const hinge = new THREE.Group()
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).lerp(new THREE.Color('#ffffff'), 0.82), transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }))
  glass.position.set(width / 2, bottom + height / 2, 0)
  const border = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: colour }))
  border.position.copy(glass.position)
  const name = textPlane(label, colour, Math.min(width - 0.2, 4.4))
  name.position.set(width / 2, bottom + 0.45, 0.02)
  name.renderOrder = 1

  const drawing = new THREE.Group()
  const solidInk = new THREE.MeshBasicMaterial({ color: 0x0f172a })
  const dashInk = new THREE.MeshBasicMaterial({ color: 0x334155 })
  joinLines(segments).forEach(({ type, u1, v1, u2, v2 }) => {
    const from = [GAP + u1, bottom + GAP + v1]
    const to = [GAP + u2, bottom + GAP + v2]
    if (type === 'visible') { drawing.add(lineBar(solidInk, ...from, ...to, 0.09)); return }
    const count = (u2 - u1 + v2 - v1) * 3
    const at = (part) => from.map((value, index) => value + (to[index] - value) * part)
    for (let index = 0; index < count; index += 1) drawing.add(lineBar(dashInk, ...at((index + 0.15) / count), ...at((index + 0.75) / count), 0.05))
  })
  drawing.visible = false
  hinge.add(glass, border, name, drawing)
  return { hinge, drawing }
}

/** Projection rays: from in front of the solid, through it, to the plane behind. */
function rayPairs(shape, view, segments) {
  const [length, width, height] = shape.size
  const nodes = new Map()
  joinLines(segments).forEach(({ u1, v1, u2, v2 }) => [[u1, v1], [u2, v2]].forEach((node) => nodes.set(String(node), node)))
  return [...nodes.values()].map(([u, v]) => {
    if (view === 'front') return [new THREE.Vector3(u, v, 1.6), new THREE.Vector3(u, v, -width - GAP)]
    if (view === 'top') return [new THREE.Vector3(u, height + 1.6, -v), new THREE.Vector3(u, -GAP, -v)]
    return [new THREE.Vector3(-1.6, v, u - width), new THREE.Vector3(length + GAP, v, u - width)]
  })
}

/**
 * `projected`: views already drawn on the walls; `active`: the one whose rays show; `fold`: 0 closed box, 1 flat sheet;
 * `look`: { from: 'free' | view id } – a new object moves the camera there.
 */
export default function ProjectionBoxScene({ shape, box, projected, active, fold, look, label }) {
  const mount = useRef(null)
  const world = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = mount.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true })
    } catch {
      setFailed(true)
      return undefined
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf1f5f9)
    const camera = new THREE.PerspectiveCamera(32, host.clientWidth / host.clientHeight, 0.1, 300)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false

    const { group: solid, materials } = solidGroup(shape, faceColour)
    scene.add(solid)
    const [length, width, height] = shape.size
    const views = threeViews(shape)
    const walls = new THREE.Group()
    const panels = Object.fromEntries(VIEW_IDS.map((view) => [view, panel(shape, view, views[view])]))
    VIEW_IDS.forEach((view) => {
      panels[view].hinge.position.set(view === 'left' ? length + GAP : -GAP, -GAP, -width - GAP)
      walls.add(panels[view].hinge)
    })
    scene.add(walls)
    const rays = Object.fromEntries(VIEW_IDS.map((view) => {
      const pairs = rayPairs(shape, view, views[view])
      const lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pairs.flat()), new THREE.LineBasicMaterial({ color: BOX_VIEWS[view].colour }))
      lines.frustumCulled = false
      lines.visible = false
      scene.add(lines)
      return [view, { lines, pairs }]
    }))
    const growRays = (view, part) => {
      const { lines, pairs } = rays[view]
      const position = lines.geometry.attributes.position
      pairs.forEach(([from, to], index) => position.setXYZ(index * 2 + 1, ...from.clone().lerp(to, part).toArray()))
      position.needsUpdate = true
    }

    /** Frames the closed box, or the flat sheet, at any screen shape. */
    const frame = (from, open) => {
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const fit = (w, h) => Math.max(h / 2 / half, w / 2 / half / camera.aspect) * 1.12
      const centre = new THREE.Vector3(length / 2, height / 2, -width / 2)
      const reach = Math.hypot(length, width, height) + (box ? 2.6 : 0.6)
      const direction = { free: [-0.75, 0.62, 1], front: [0, 0, 1], top: [0, 1, 0.0001], left: [-1, 0, 0] }[from]
      const position = centre.clone().add(new THREE.Vector3(...direction).normalize().multiplyScalar(fit(reach, reach)))
      const flat = new THREE.Vector3((length + width + 2 * GAP) / 2, (height - width - 2 * GAP) / 2, -width - GAP)
      const flatAt = flat.clone().add(new THREE.Vector3(0, 0, fit(length + width + 4 * GAP, height + width + 4 * GAP)))
      controls.target.copy(centre.lerp(flat, open))
      camera.position.copy(position.lerp(flatAt, open))
      // Half open, the walls swing towards the viewer: step back to keep them in the picture
      camera.position.sub(controls.target).multiplyScalar(1 + 0.4 * Math.sin(Math.PI * open)).add(controls.target)
      controls.update()
    }

    const state = { growing: null, open: 0, from: 'free' }
    const onResize = () => {
      if (!host.clientWidth || !host.clientHeight) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
      frame(state.from, state.open)
    }
    const observer = new ResizeObserver(onResize)
    observer.observe(host)
    renderer.setAnimationLoop((time) => {
      if (state.growing) {
        state.growing.start ??= time
        const part = Math.min(1, (time - state.growing.start) / 1100)
        growRays(state.growing.view, part)
        if (part === 1) {
          panels[state.growing.view].drawing.visible = true
          state.growing = null
        }
      }
      renderer.render(scene, camera)
    })
    world.current = { walls, panels, rays, growRays, materials, solid, frame, state }
    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controls.dispose()
      release(scene)
      renderer.dispose()
      renderer.domElement.remove()
      world.current = null
    }
  }, [shape, box])

  useEffect(() => {
    const now = world.current
    if (!now) return
    now.walls.visible = box
    now.state.growing = null
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    VIEW_IDS.forEach((view) => {
      const shown = projected.includes(view)
      const grows = shown && view === active && !now.panels[view].drawing.visible && !still
      now.rays[view].lines.visible = box && shown && view === active && fold === 0
      if (grows) {
        now.growRays(view, 0)
        now.state.growing = { view }
      } else {
        now.growRays(view, 1)
        now.panels[view].drawing.visible = shown
      }
    })
  }, [shape, box, projected, active, fold])

  useEffect(() => {
    const now = world.current
    if (!now) return
    const turn = -(1 - fold) * (Math.PI / 2)
    now.panels.top.hinge.rotation.x = turn
    now.panels.left.hinge.rotation.y = turn
    now.materials.forEach((material) => { material.opacity = 1 - fold })
    now.solid.visible = fold < 1
    now.state.open = fold
    now.state.from = look.from
    now.frame(look.from, fold)
  }, [shape, box, fold, look])

  if (failed) {
    return (
      <div className="grid h-full place-items-center p-6 text-center text-sm text-slate-700">
        <div className="w-full max-w-md"><IsometricPicture shape={shape} label={label} /><p className="mt-3">Thiết bị này không mở được hình 3D. Em vẫn làm được phần xếp hình và chọn nét khuất với hình ở trên.</p></div>
      </div>
    )
  }
  return <div ref={mount} role="img" aria-label={label} className="h-full w-full" />
}

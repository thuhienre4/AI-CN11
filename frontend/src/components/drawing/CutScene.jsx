import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { splitSolid } from '../../simulations/cutLab'
import { IsometricPicture } from './DrawingFigures'
import { release, solidGroup } from './solidMesh'

const PLAIN = { front: '#5b7fa8', top: '#8fa9c4', other: '#48688c' }
const CUT = '#c2410c'

/** A solid with a knife plane at depth `at`; the part in front is lifted away and the cut face shows in orange. */
export default function CutScene({ task, at, label }) {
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
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xf1f5f9)
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    const [length, width, height] = task.size
    const knife = new THREE.Mesh(new THREE.PlaneGeometry(length + 2, height + 2), new THREE.MeshBasicMaterial({ color: CUT, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }))
    const rim = new THREE.LineSegments(new THREE.EdgesGeometry(knife.geometry), new THREE.LineBasicMaterial({ color: CUT }))
    knife.add(rim)
    scene.add(knife)
    const parts = new THREE.Group()
    scene.add(parts)

    const observer = new ResizeObserver(() => {
      if (!host.clientWidth || !host.clientHeight) return
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
      const reach = Math.hypot(length, width + 2, height) + 1.5
      const distance = (reach / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect)) * 1.08
      controls.target.set(length / 2, height / 2, 1 - width / 2)
      camera.position.copy(controls.target).add(new THREE.Vector3(-0.6, 0.65, 1).normalize().multiplyScalar(distance))
      controls.update()
    })
    observer.observe(host)
    renderer.setAnimationLoop(() => renderer.render(scene, camera))
    world.current = { parts, knife }
    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      controls.dispose()
      release(scene)
      renderer.dispose()
      renderer.domElement.remove()
      world.current = null
    }
  }, [task])

  useEffect(() => {
    const now = world.current
    if (!now) return
    release(now.parts)
    now.parts.clear()
    const paint = (normal, [, y]) => (at > 0 && normal[1] === -1 && y === at ? CUT : normal[1] === -1 ? PLAIN.front : normal[2] === 1 ? PLAIN.top : PLAIN.other)
    const { kept, removed } = splitSolid(task, at)
    now.parts.add(solidGroup(kept, paint).group)
    if (removed) {
      const { group, materials } = solidGroup(removed, paint)
      materials.forEach((material) => { material.opacity = 0.22; material.depthWrite = false })
      group.position.z = 2.2
      now.parts.add(group)
    }
    now.knife.position.set(task.size[0] / 2, task.size[2] / 2, at > 0 ? -at : 0.6)
  }, [task, at])

  if (failed) return <div className="grid h-full place-items-center p-6"><IsometricPicture shape={splitSolid(task, at).kept} label={label} /></div>
  return <div ref={mount} role="img" aria-label={label} className="h-full w-full" />
}

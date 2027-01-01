import { useEffect, useRef, useState } from 'react'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { THREE, makeMaterials } from '../../simulations/book3d/kit'
import { SCENES } from '../../simulations/book3d/scenes'

const calm = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
function free(object) {
  object.traverse((part) => {
    part.geometry?.dispose()
    if (part.isInstancedMesh) part.dispose()
    // Materials of the kit are shared; sprites and signs own theirs
    if (part.material?.userData.own) { part.material.map?.dispose(); part.material.dispose() }
  })
}

/** One realistic picture of a lab. `state` is what the student has done; each change builds the scene again and lets
 * the newest part drop into place. It draws only while something moves, so an idle page costs nothing. */
export default function Scene3D({ scene: name, state, label, caption, onFail }) {
  const holder = useRef(null)
  const stage = useRef(null)
  const [ready, setReady] = useState(false)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const element = holder.current
    let renderer
    try { renderer = new THREE.WebGLRenderer({ antialias: true }) } catch { onFail?.(); return undefined }
    const setting = SCENES[name]
    // Reading the log of each shader would stop the page while it compiles
    renderer.debug.checkShaderErrors = false
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = setting.exposure ?? 0.9
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.style.touchAction = 'pan-y'
    element.append(renderer.domElement)

    const world = new THREE.Scene()
    const sky = setting.outdoor ? '#a9cfe8' : '#b9c0c8'
    world.background = new THREE.Color(sky)
    world.fog = new THREE.Fog(sky, 13, 30)
    const shades = new THREE.PMREMGenerator(renderer)
    const room = shades.fromScene(new RoomEnvironment(renderer), 0.04)
    world.environment = room.texture
    world.add(new THREE.HemisphereLight('#e7f1ff', '#8b7355', setting.outdoor ? 0.9 : 0.35))
    const sun = new THREE.DirectionalLight('#fff1dc', setting.outdoor ? 3.4 : 3)
    sun.position.set(-4, 7, 5)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 })
    sun.shadow.bias = -0.0004
    sun.shadow.normalBias = 0.05
    world.add(sun)

    const camera = new THREE.PerspectiveCamera(30, 1.2, 0.1, 60)
    camera.position.set(...setting.camera)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(...setting.target)
    Object.assign(controls, { enablePan: false, enableZoom: false, minPolarAngle: 0.5, maxPolarAngle: 1.5, minAzimuthAngle: -0.9, maxAzimuthAngle: 0.9, rotateSpeed: 0.6 })
    controls.update()

    const kit = makeMaterials()
    const view = { model: null, landed: 0, frame: 0, visible: true, turn: 0, gone: false, compiling: Promise.resolve() }
    const clock = new THREE.Clock(), still = calm()
    const draw = () => {
      view.frame = 0
      const time = clock.getElapsedTime()
      let busy = false
      view.model?.traverse((part) => {
        if (part.userData.tick && !still) { part.userData.tick(time); busy = true }
        if (part.userData.home !== undefined) {
          const t = still ? 1 : Math.min(1, (time - view.landed) / 0.55)
          part.position.y = part.userData.home + part.userData.drop * (1 - t) ** 3
          if (t < 1) busy = true
        }
      })
      renderer.render(world, camera)
      if (busy) wake()
    }
    const wake = () => { if (!view.frame && view.visible && view.model) view.frame = requestAnimationFrame(draw) }
    controls.addEventListener('change', wake)
    const fit = () => {
      const width = element.clientWidth, height = Math.round(Math.min(width * 0.84, window.innerHeight * 0.5))
      if (!width) return
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      // Steps back as far as the sides of the scene need, keeping the direction the student has turned to
      const aim = new THREE.Vector3(...setting.target), away = camera.position.clone().sub(aim)
      camera.position.copy(aim).add(away.setLength(Math.max(5.5, setting.half / (Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) + 0.9)))
      controls.update()
      wake()
    }
    const resize = new ResizeObserver(fit)
    resize.observe(element)
    const watch = new IntersectionObserver(([entry]) => { view.visible = entry.isIntersecting; wake() })
    watch.observe(element)
    stage.current = {
      async show(next) {
        const model = setting.build(kit, next), turn = ++view.turn
        // The graphics card prepares new materials in the background; until then the old picture stays
        const compiled = renderer.compileAsync(model, camera, world)
        view.compiling = Promise.allSettled([view.compiling, compiled])
        try { await compiled } catch { /* drawing will prepare them instead */ }
        if (view.gone || turn !== view.turn) { free(model); return }
        if (view.model) { world.remove(view.model); free(view.model) }
        view.model = model
        view.landed = clock.getElapsedTime()
        model.traverse((part) => { if (part.userData.step && part.userData.step === next.last) part.userData.home = part.position.y })
        world.add(model)
        setShown(true)
        wake()
      },
    }
    fit()
    setReady(true)
    return () => {
      stage.current = null
      view.gone = true
      cancelAnimationFrame(view.frame); resize.disconnect(); watch.disconnect(); controls.dispose()
      renderer.domElement.remove()
      // Materials that are still being prepared must outlive the page, or three.js looks for them in vain
      view.compiling.then(() => {
        if (view.model) free(view.model)
        kit.dispose(); room.dispose(); shades.dispose(); sun.shadow.map?.dispose(); renderer.dispose(); renderer.forceContextLoss()
      })
    }
  }, [name, onFail])

  const key = JSON.stringify(state)
  useEffect(() => { if (ready) stage.current?.show(JSON.parse(key)) }, [ready, key, name])

  return (
    <div role="img" aria-label={label} className="relative overflow-hidden rounded-lg bg-slate-200" style={{ minHeight: 200 }}>
      <div ref={holder} />
      {!shown && <p className="absolute inset-0 grid animate-pulse place-items-center bg-slate-200 text-sm font-semibold text-slate-600">Đang dựng hình…</p>}
      {caption && <p className="pointer-events-none absolute inset-x-2 bottom-2 mx-auto w-fit rounded-md bg-slate-950/75 px-3 py-1 text-center text-sm font-semibold text-white">{caption}</p>}
    </div>
  )
}

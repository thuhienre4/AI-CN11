import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

import { useLabLesson } from '../hooks/useLabLesson'
import { useLabOpened } from '../hooks/useLabOpened'
import { useAuthStore } from '../store'
import { recordLocalLearningEvent } from '../utils/learningEvents'
import { isImmersiveVrSupported, requestVrSession, wrapText } from '../simulations/vrSupport'
import {
  PPE_ITEMS, STEPS, TERMINALS, WIRES_NEEDED, act, checkWiring, evaluate, initialLab, score, PROBLEM_TEXT,
} from '../simulations/electricLab'

const LESSON_ID = 120303 // Công nghệ 12 – Bài 10
const WALL_Z = -1.4

// Where everything sits on the wall, in metres in front of a standing student
const LAYOUT = {
  panel: { x: -1.05, y: 1.45 },
  switch1: { x: -0.3, y: 1.15, label: 'Công tắc 1 · chân cầu thang' },
  switch2: { x: 0.45, y: 1.55, label: 'Công tắc 2 · đầu cầu thang' },
  lamp: { x: 1.1, y: 1.95 },
}
const TERMINAL_POS = {
  cb_out: [-1.15, 1.18], N: [-0.95, 1.18],
  S1_C: [-0.4, 0.95], S1_1: [-0.3, 0.95], S1_2: [-0.2, 0.95],
  S2_C: [0.35, 1.35], S2_1: [0.45, 1.35], S2_2: [0.55, 1.35],
  LAMP_1: [1.02, 1.72], LAMP_2: [1.18, 1.72],
}
const TERMINAL_COLOR = { cb_out: 0xdc2626, N: 0x2563eb, LAMP_1: 0xf59e0b, LAMP_2: 0xf59e0b }
const SHORT_NAMES = { cb_out: 'Pha', N: 'N', S1_C: 'C', S1_1: '1', S1_2: '2', S2_C: 'C', S2_1: '1', S2_2: '2', LAMP_1: 'Đ1', LAMP_2: 'Đ2' }

function textSprite(text, { size = 0.06, color = '#0f172a', background = 'rgba(255,255,255,0.92)' } = {}) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  const font = 'bold 44px system-ui, sans-serif'
  context.font = font
  canvas.width = Math.ceil(context.measureText(text).width) + 36
  canvas.height = 64
  context.font = font
  context.fillStyle = background
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = color
  context.textBaseline = 'middle'
  context.fillText(text, 18, 34)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthTest: false }))
  sprite.scale.set((size * canvas.width) / canvas.height, size, 1)
  sprite.renderOrder = 5
  return sprite
}

/** A flat button floating in the room, so the whole lab can be done with the VR controller alone. */
function buttonMesh(label, action, { width = 0.36, tone = '#1f4e79' } = {}) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 112
  const context = canvas.getContext('2d')
  context.fillStyle = tone
  context.fillRect(0, 0, 512, 112)
  context.fillStyle = '#fff'
  context.font = 'bold 40px system-ui, sans-serif'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, 256, 58, 490)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * 112) / 512), new THREE.MeshBasicMaterial({ map: texture }))
  mesh.userData.action = action
  return mesh
}

function panelTexture(lines, tone) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 300
  const context = canvas.getContext('2d')
  context.fillStyle = 'rgba(255,255,255,0.95)'
  context.fillRect(0, 0, 1024, 300)
  context.fillStyle = { danger: '#b91c1c', success: '#047857', warning: '#b45309' }[tone] || '#12304d'
  context.fillRect(0, 0, 14, 300)
  context.fillStyle = '#0f172a'
  context.font = 'bold 46px system-ui, sans-serif'
  context.fillText(lines[0], 36, 62, 960)
  context.font = '36px system-ui, sans-serif'
  lines.slice(1).forEach((line, index) => context.fillText(line, 36, 124 + index * 52, 960))
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** The same wiring without the 3D view: keyboard and screen-reader users choose the two terminals here. */
function WireForm({ onWire }) {
  const ids = Object.keys(TERMINALS)
  const [from, setFrom] = useState(ids[0])
  const [to, setTo] = useState(ids[2])
  const field = 'min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-xs'
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1">
      <select aria-label="Cực đầu" value={from} onChange={(event) => setFrom(event.target.value)} className={field}>
        {ids.map((id) => <option key={id} value={id}>{TERMINALS[id].label}</option>)}
      </select>
      <span aria-hidden="true">↔</span>
      <select aria-label="Cực cuối" value={to} onChange={(event) => setTo(event.target.value)} className={field}>
        {ids.map((id) => <option key={id} value={id}>{TERMINALS[id].label}</option>)}
      </select>
      <button type="button" className="secondary-button" disabled={from === to} onClick={() => onWire(from, to)}>Nối / tháo</button>
    </div>
  )
}

export default function ElectricLab() {
  const { lessonId, title: lessonTitle } = useLabLesson(LESSON_ID)
  useLabOpened(lessonId)
  const user = useAuthStore((state) => state.user)
  const [lab, setLab] = useState(() => initialLab('guided'))
  const [vrSupported, setVrSupported] = useState(false)
  const [flash, setFlash] = useState(false)
  const mount = useRef(null)
  const scene3d = useRef(null)
  const labRef = useRef(lab)
  labRef.current = lab

  const dispatch = useCallback((action) => {
    setLab((current) => {
      const next = act(current, action)
      if (next.mistakes.length > current.mistakes.length && next.mistakes.at(-1).id === 'shock') {
        setFlash(true)
        window.setTimeout(() => setFlash(false), 900)
      }
      return next
    })
  }, [])

  const restart = (mode = lab.mode) => setLab(initialLab(mode))

  useEffect(() => { isImmersiveVrSupported().then(setVrSupported) }, [])

  // Record the result once the lab is finished or failed
  const recorded = useRef(false)
  useEffect(() => {
    if (!(lab.finished || lab.failed) || recorded.current) return
    recorded.current = true
    const result = score(lab)
    recordLocalLearningEvent(user?.id, {
      lesson_id: lessonId,
      event_type: 'simulation_completed',
      duration_seconds: result.seconds,
      score: result.points,
      payload: { lab: 'vr-electric-two-way', mode: lab.mode, passed: result.passed, mistakes: lab.mistakes.map((item) => item.id) },
    })
  }, [lab, lessonId, user?.id])
  useEffect(() => { if (!lab.finished && !lab.failed) recorded.current = false }, [lab.finished, lab.failed])

  // ---------------------------------------------------------------- the 3D room, built once
  useEffect(() => {
    const host = mount.current
    if (!host) return undefined
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(host.clientWidth, host.clientHeight)
    renderer.xr.enabled = true
    renderer.xr.setReferenceSpaceType('local-floor')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0xe8edf3)
    const camera = new THREE.PerspectiveCamera(60, host.clientWidth / host.clientHeight, 0.05, 50)
    camera.position.set(0, 1.5, 0.9)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, 1.4, WALL_Z)
    controls.enablePan = false
    controls.minDistance = 0.8
    controls.maxDistance = 3.5
    controls.minAzimuthAngle = -0.8
    controls.maxAzimuthAngle = 0.8
    controls.update()

    scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 1.4))
    const sun = new THREE.DirectionalLight(0xffffff, 1.1)
    sun.position.set(1, 3, 2)
    scene.add(sun)

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }))
    floor.rotation.x = -Math.PI / 2
    scene.add(floor)
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshStandardMaterial({ color: 0xf8fafc }))
    wall.position.set(0, 1.3, WALL_Z - 0.01)
    scene.add(wall)
    // Stairs drawn on the wall, so "bottom" and "top" of the stairs make sense
    for (let index = 0; index < 6; index += 1) {
      const stair = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.3), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }))
      stair.position.set(-0.25 + index * 0.16, 0.1 + index * 0.16, WALL_Z + 0.15)
      scene.add(stair)
    }

    const pickables = []
    const add = (mesh, data) => { Object.assign(mesh.userData, data); pickables.push(mesh); scene.add(mesh); return mesh }

    // Panel and breaker
    const panelBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.08), new THREE.MeshStandardMaterial({ color: 0x475569 }))
    panelBox.position.set(LAYOUT.panel.x, LAYOUT.panel.y, WALL_Z + 0.04)
    scene.add(panelBox)
    const breakerBody = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.05), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }))
    breakerBody.position.set(LAYOUT.panel.x, LAYOUT.panel.y + 0.06, WALL_Z + 0.1)
    scene.add(breakerBody)
    const lever = add(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.05), new THREE.MeshStandardMaterial({ color: 0x1f2937 })), { action: { type: 'breaker' } })
    const breakerLabel = textSprite('APTOMAT: ON', { size: 0.045 })
    breakerLabel.position.set(LAYOUT.panel.x, LAYOUT.panel.y + 0.2, WALL_Z + 0.13)
    scene.add(breakerLabel)
    const panelTitle = textSprite('Tủ điện', { size: 0.05 })
    panelTitle.position.set(LAYOUT.panel.x, LAYOUT.panel.y + 0.33, WALL_Z + 0.05)
    scene.add(panelTitle)

    // Two three-way switches
    const rockers = {}
    ;['switch1', 'switch2'].forEach((which) => {
      const { x, y, label } = LAYOUT[which]
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.02), new THREE.MeshStandardMaterial({ color: 0xffffff }))
      plate.position.set(x, y, WALL_Z + 0.01)
      scene.add(plate)
      rockers[which] = add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.1, 0.03), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })), { action: { type: 'switch', which } })
      rockers[which].position.set(x, y, WALL_Z + 0.035)
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.03), new THREE.MeshStandardMaterial({ color: 0x64748b }))
      box.position.set(x, y - 0.2, WALL_Z + 0.01)
      scene.add(box)
      const name = textSprite(label, { size: 0.055 })
      name.position.set(x, y + 0.13, WALL_Z + 0.05)
      scene.add(name)
    })

    // Lamp
    const bulbMaterial = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0x000000, transparent: true, opacity: 0.9 })
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), bulbMaterial)
    bulb.position.set(LAYOUT.lamp.x, LAYOUT.lamp.y, WALL_Z + 0.15)
    scene.add(bulb)
    const lampLight = new THREE.PointLight(0xfff3c4, 0, 4)
    lampLight.position.copy(bulb.position)
    scene.add(lampLight)
    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x334155 }))
    socket.position.set(LAYOUT.lamp.x, LAYOUT.lamp.y + 0.12, WALL_Z + 0.15)
    scene.add(socket)

    // Terminals
    const terminalMeshes = {}
    Object.entries(TERMINAL_POS).forEach(([id, [x, y]]) => {
      const mesh = add(new THREE.Mesh(new THREE.SphereGeometry(0.022, 16, 12), new THREE.MeshStandardMaterial({ color: TERMINAL_COLOR[id] || 0x0f766e })), { terminal: id })
      mesh.position.set(x, y, WALL_Z + 0.05)
      terminalMeshes[id] = mesh
      const name = textSprite(SHORT_NAMES[id], { size: 0.05 })
      name.position.set(x, y - 0.045, WALL_Z + 0.06)
      scene.add(name)
    })

    // Instruction board and controller buttons, rebuilt when the lab changes
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.44), new THREE.MeshBasicMaterial({ transparent: true }))
    board.position.set(0.1, 2.3, WALL_Z + 0.02)
    scene.add(board)
    const buttonGroup = new THREE.Group()
    buttonGroup.position.set(1.15, 1.05, WALL_Z + 0.25)
    buttonGroup.rotation.y = -0.35
    scene.add(buttonGroup)
    const wireGroup = new THREE.Group()
    scene.add(wireGroup)

    // Picking: mouse on screen, controller ray in the headset
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    const pick = (hits) => {
      const hit = hits.find((item) => item.object.userData.action || item.object.userData.terminal)
      if (!hit) return false
      const { action, terminal } = hit.object.userData
      if (terminal) dispatchRef.current({ type: 'terminal', terminal })
      else dispatchRef.current(action)
      return true
    }
    const targets = () => [...pickables, ...buttonGroup.children]
    const onClick = (event) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      raycaster.setFromCamera(pointer, camera)
      pick(raycaster.intersectObjects(targets(), false))
    }
    let downAt = null
    renderer.domElement.addEventListener('pointerdown', (event) => { downAt = [event.clientX, event.clientY] })
    renderer.domElement.addEventListener('pointerup', (event) => {
      // a drag rotates the view; only a click acts
      if (downAt && Math.hypot(event.clientX - downAt[0], event.clientY - downAt[1]) < 6) onClick(event)
      downAt = null
    })

    const rotation = new THREE.Matrix4()
    const controllers = [0, 1].map((index) => {
      const controller = renderer.xr.getController(index)
      controller.addEventListener('select', () => {
        rotation.identity().extractRotation(controller.matrixWorld)
        raycaster.ray.origin.setFromMatrixPosition(controller.matrixWorld)
        raycaster.ray.direction.set(0, 0, -1).applyMatrix4(rotation)
        pick(raycaster.intersectObjects(targets(), false))
      })
      const ray = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -3)]),
        new THREE.LineBasicMaterial({ color: 0xffffff }))
      controller.add(ray)
      scene.add(controller)
      return controller
    })

    const onResize = () => {
      camera.aspect = host.clientWidth / host.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(host.clientWidth, host.clientHeight)
    }
    window.addEventListener('resize', onResize)
    renderer.setAnimationLoop(() => {
      if (!renderer.xr.isPresenting) controls.update()
      renderer.render(scene, camera)
    })

    scene3d.current = { renderer, scene, lever, breakerLabel, rockers, bulbMaterial, lampLight, terminalMeshes, board, buttonGroup, wireGroup }
    return () => {
      window.removeEventListener('resize', onResize)
      renderer.setAnimationLoop(null)
      controllers.forEach((controller) => scene.remove(controller))
      renderer.dispose()
      host.removeChild(renderer.domElement)
      scene3d.current = null
    }
  }, [])

  const dispatchRef = useRef(dispatch)
  dispatchRef.current = dispatch

  // ---------------------------------------------------------------- draw the lab state into the room
  const circuit = useMemo(() => evaluate(lab.wires, lab), [lab])
  useEffect(() => {
    const view = scene3d.current
    if (!view) return
    const { lever, breakerLabel, rockers, bulbMaterial, lampLight, terminalMeshes, board, buttonGroup, wireGroup, scene } = view
    lever.position.set(LAYOUT.panel.x, LAYOUT.panel.y + (lab.breakerOn ? 0.1 : 0.02), WALL_Z + 0.14)
    breakerLabel.material.map.dispose()
    const label = textSprite(lab.tripped ? 'APTOMAT: NHẢY (OFF)' : `APTOMAT: ${lab.breakerOn ? 'ON' : 'OFF'}`, { size: 0.045, color: lab.breakerOn ? '#b91c1c' : '#047857' })
    breakerLabel.material = label.material
    breakerLabel.scale.copy(label.scale)
    ;['switch1', 'switch2'].forEach((which) => { rockers[which].rotation.x = lab[which] === 1 ? -0.35 : 0.35 })
    bulbMaterial.emissive.setHex(circuit.lit ? 0xfacc15 : 0x000000)
    bulbMaterial.emissiveIntensity = circuit.lit ? 1.6 : 0
    lampLight.intensity = circuit.lit ? 2.2 : 0
    scene.background.setHex(flash ? 0xfca5a5 : 0xe8edf3)
    Object.entries(terminalMeshes).forEach(([id, mesh]) => {
      mesh.scale.setScalar(lab.pending === id ? 1.6 : 1)
      mesh.material.emissive.setHex(lab.pending === id ? 0x22c55e : 0x000000)
    })

    // Wires as hanging tubes
    wireGroup.children.slice().forEach((child) => { child.geometry.dispose(); wireGroup.remove(child) })
    lab.wires.forEach(([a, b]) => {
      const [ax, ay] = TERMINAL_POS[a]
      const [bx, by] = TERMINAL_POS[b]
      const start = new THREE.Vector3(ax, ay, WALL_Z + 0.06)
      const end = new THREE.Vector3(bx, by, WALL_Z + 0.06)
      const middle = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, -0.12, 0.05))
      const curve = new THREE.QuadraticBezierCurve3(start, middle, end)
      const live = lab.breakerOn && circuit.isLive(a)
      const color = a === 'N' || b === 'N' ? 0x2563eb : live ? 0xdc2626 : 0x854d0e
      wireGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.008, 6), new THREE.MeshStandardMaterial({ color })))
    })

    // Instruction board
    const current = STEPS.find((step) => step.id === lab.step)
    const title = lab.finished ? 'Hoàn thành' : lab.failed ? 'Bài dừng do lỗi an toàn' : `Bước ${STEPS.indexOf(current) + 1}/6: ${current.title}`
    board.material.map?.dispose()
    board.material.map = panelTexture([title, ...wrapText(lab.message.text, 52, 4)], lab.message.tone)
    board.material.needsUpdate = true

    // Controller buttons for the current step
    buttonGroup.children.slice().forEach((child) => { child.material.map?.dispose(); child.geometry.dispose(); buttonGroup.remove(child) })
    const buttons = []
    if (lab.step === 'ppe') {
      PPE_ITEMS.forEach((item) => buttons.push([`${lab.ppe.includes(item.id) ? '☑' : '☐'} ${item.label}`, { type: 'ppe', item: item.id }, '#334155']))
      buttons.push(['Đã mặc xong', { type: 'ppe_done' }, '#047857'])
    }
    if (['test_dead', 'wire', 'breaker_on', 'verify'].includes(lab.step)) {
      buttons.push([lab.tool === 'tester' ? '◉ Bút thử điện' : '○ Bút thử điện', { type: 'tool', tool: lab.tool === 'tester' ? 'hand' : 'tester' }, '#7c3aed'])
    }
    if (lab.step === 'wire') buttons.push([`Nối xong (${lab.wires.length}/${WIRES_NEEDED})`, { type: 'wire_done' }, '#047857'])
    if (lab.step === 'verify') buttons.push(['Hoàn thành', { type: 'finish' }, '#047857'])
    buttons.forEach(([text, action, tone], index) => {
      const mesh = buttonMesh(text, action, { tone, width: 0.42 })
      mesh.position.set(0, -index * 0.11, 0)
      buttonGroup.add(mesh)
    })
  }, [lab, circuit, flash])

  const enterVr = async () => {
    try {
      const session = await requestVrSession()
      await scene3d.current?.renderer.xr.setSession(session)
    } catch {
      setLab((current) => ({ ...current, message: { tone: 'warning', text: 'Không mở được chế độ VR. Hãy đeo kính, cho phép trình duyệt dùng thiết bị VR rồi thử lại.' } }))
    }
  }

  const result = lab.finished || lab.failed ? score(lab) : null
  const stepNo = STEPS.findIndex((step) => step.id === lab.step)
  const toneClass = { danger: 'bg-red-50 text-red-900 border-red-200', success: 'bg-emerald-50 text-emerald-900 border-emerald-200', warning: 'bg-amber-50 text-amber-900 border-amber-200' }[lab.message.tone] || 'bg-slate-50 text-slate-800 border-slate-200'

  return (
    <main className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Phòng lab VR · {lessonId === LESSON_ID ? 'Công nghệ 12 · Bài 10, Bài 11' : `Công nghệ ${Math.floor(lessonId / 10000)} · ${lessonTitle}`}</p>
          <h1 className="text-2xl font-bold text-slate-950">Lắp mạch đèn cầu thang an toàn</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-600">Điều khiển một bóng đèn từ hai vị trí bằng hai công tắc ba cực. Làm đúng quy trình an toàn điện: mặc bảo hộ, ngắt điện, thử điện, đấu dây, đóng điện và kiểm tra.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-lg border border-slate-300 bg-white p-1" role="group" aria-label="Chế độ">
            {[['guided', 'Hướng dẫn'], ['exam', 'Kiểm tra']].map(([mode, label]) => (
              <button key={mode} type="button" aria-pressed={lab.mode === mode} onClick={() => restart(mode)}
                className={`rounded-md px-3 py-1 text-sm font-semibold ${lab.mode === mode ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>{label}</button>
            ))}
          </div>
          {vrSupported
            ? <button type="button" className="primary-button" onClick={enterVr}>Vào phòng lab bằng kính VR</button>
            : <span className="max-w-xs self-center text-xs text-slate-500" title="Trình duyệt này không có thiết bị VR">Muốn dùng kính VR: mở trang này bằng trình duyệt trên kính (ví dụ Meta Quest Browser).</span>}
          <Link to="/vr-lab" className="secondary-button">Các phòng lab</Link>
          <Link to={`/lessons/${lessonId}`} className="secondary-button">Về bài học</Link>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100" style={{ height: '68vh', minHeight: 420 }}>
          <div ref={mount} className="h-full w-full" aria-label="Phòng lab 3D: bấm vào aptomat, công tắc, các cực để thao tác; kéo để xoay góc nhìn" />
          {flash && <div className="pointer-events-none absolute inset-0 grid place-items-center bg-red-600/40 text-3xl font-black text-white">⚡ ĐIỆN GIẬT!</div>}
          <p className="pointer-events-none absolute bottom-2 left-3 rounded bg-white/80 px-2 py-1 text-xs text-slate-600">Bấm để thao tác · kéo để xoay · cuộn để phóng to</p>
        </div>

        <aside className="space-y-3">
          <ol className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
            {STEPS.map((step, index) => (
              <li key={step.id} className={`flex items-center gap-2 rounded px-2 py-1 ${index === stepNo && !lab.finished ? 'bg-slate-100 font-semibold' : ''}`}>
                <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${index < stepNo || lab.finished ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'}`}>{index < stepNo || lab.finished ? '✓' : index + 1}</span>
                {step.title}
              </li>
            ))}
          </ol>

          <p role="status" className={`rounded-xl border p-3 text-sm ${toneClass}`}>{lab.message.text}</p>

          {!lab.finished && !lab.failed && (
            <div className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
              {lab.step === 'ppe' && (
                <>
                  <p className="font-semibold">Chọn trang bị trước khi làm việc với điện:</p>
                  {PPE_ITEMS.map((item) => (
                    <label key={item.id} className="mt-1 flex items-center gap-2">
                      <input type="checkbox" checked={lab.ppe.includes(item.id)} onChange={() => dispatch({ type: 'ppe', item: item.id })} /> {item.label}
                    </label>
                  ))}
                  <button type="button" className="primary-button mt-2 w-full" onClick={() => dispatch({ type: 'ppe_done' })}>Đã mặc xong</button>
                </>
              )}
              {lab.step === 'breaker_off' && <button type="button" className="primary-button w-full" onClick={() => dispatch({ type: 'breaker' })}>Gạt aptomat xuống OFF</button>}
              {['test_dead', 'wire', 'breaker_on', 'verify'].includes(lab.step) && (
                <div className="flex gap-2" role="group" aria-label="Dụng cụ">
                  {[['hand', '✋ Tay / kìm'], ['tester', '🪛 Bút thử điện']].map(([tool, label]) => (
                    <button key={tool} type="button" aria-pressed={lab.tool === tool} onClick={() => dispatch({ type: 'tool', tool })}
                      className={`flex-1 rounded-md border px-2 py-1 font-semibold ${lab.tool === tool ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300'}`}>{label}</button>
                  ))}
                </div>
              )}
              {lab.step === 'test_dead' && (
                <button type="button" className="primary-button mt-2 w-full" onClick={() => dispatch({ type: 'probe', terminal: 'cb_out' })}>
                  Chạm bút thử điện vào cực ra của aptomat
                </button>
              )}
              {lab.step === 'wire' && (
                <>
                  <p className="mt-2 text-slate-600">Bấm hai cực để nối một dây; bấm lại đúng hai cực đó để tháo. Đã nối {lab.wires.length}/{WIRES_NEEDED}.</p>
                  <WireForm onWire={(a, b) => { dispatch({ type: 'terminal', terminal: a }); dispatch({ type: 'terminal', terminal: b }) }} />
                  <ul className="mt-1 max-h-32 overflow-auto text-xs text-slate-700">
                    {lab.wires.map(([a, b]) => <li key={`${a}-${b}`}>• {TERMINALS[a].label} ↔ {TERMINALS[b].label}</li>)}
                  </ul>
                  <button type="button" className="primary-button mt-2 w-full" onClick={() => dispatch({ type: 'wire_done' })}>Đã nối xong</button>
                </>
              )}
              {lab.step === 'breaker_on' && <button type="button" className="primary-button mt-2 w-full" onClick={() => dispatch({ type: 'breaker' })}>Gạt aptomat lên ON</button>}
              {lab.step === 'verify' && (
                <>
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="secondary-button flex-1" onClick={() => dispatch({ type: 'switch', which: 'switch1' })}>Đổi công tắc 1</button>
                    <button type="button" className="secondary-button flex-1" onClick={() => dispatch({ type: 'switch', which: 'switch2' })}>Đổi công tắc 2</button>
                  </div>
                  <table className="mt-2 w-full text-center text-xs">
                    <thead><tr className="text-slate-500"><th>Công tắc 1</th><th>Công tắc 2</th><th>Đèn</th></tr></thead>
                    <tbody>{[[1, 1], [1, 2], [2, 1], [2, 2]].map(([a, b]) => {
                      const seen = lab.observed[`${a}-${b}`]
                      return <tr key={`${a}${b}`} className="border-t border-slate-100"><td>{a}</td><td>{b}</td><td>{seen === undefined ? '?' : seen ? '💡 sáng' : 'tắt'}</td></tr>
                    })}</tbody>
                  </table>
                  <button type="button" className="primary-button mt-2 w-full" onClick={() => dispatch({ type: 'finish' })}>Hoàn thành</button>
                </>
              )}
            </div>
          )}

          {result && (
            <div className={`rounded-xl border p-4 text-sm ${result.passed ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'}`}>
              <p className="text-lg font-bold">{result.passed ? '✓ Đạt' : '✕ Chưa đạt'} · {result.points}/100 điểm</p>
              <p className="text-slate-600">Thời gian: {Math.floor(result.seconds / 60)} phút {result.seconds % 60} giây · chế độ {lab.mode === 'exam' ? 'Kiểm tra' : 'Hướng dẫn'}</p>
              {result.check.problems.length > 0 && <ul className="mt-2 list-disc pl-5">{result.check.problems.map((problem) => <li key={problem}>{PROBLEM_TEXT[problem]}</li>)}</ul>}
              {lab.mistakes.length > 0 && (
                <>
                  <p className="mt-2 font-semibold">Lỗi trong quá trình làm:</p>
                  <ul className="list-disc pl-5">{lab.mistakes.map((item, index) => <li key={index}>{item.critical ? '⚠ ' : ''}{item.text}</li>)}</ul>
                </>
              )}
              <button type="button" className="primary-button mt-3 w-full" onClick={() => restart()}>Làm lại</button>
            </div>
          )}
          {!result && <button type="button" className="text-sm text-slate-600 underline" onClick={() => restart()}>Làm lại từ đầu</button>}
          {!result && lab.step === 'wire' && lab.mode === 'guided' && (
            <details className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-600">
              <summary className="cursor-pointer font-semibold">Gợi ý sơ đồ</summary>
              <p className="mt-1">{STEPS[3].hint}</p>
              <p className="mt-1">Hiện tại: {checkWiring(lab.wires).ok ? 'mạch đúng' : 'mạch chưa đúng'}.</p>
            </details>
          )}
        </aside>
      </div>
    </main>
  )
}

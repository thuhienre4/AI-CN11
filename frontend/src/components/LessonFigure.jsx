import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, AudioWaveform, BatteryMedium, Binary, Bolt, Bot, Box, Car, CircleDot, CircuitBoard, Cog, Container, Cpu, Cuboid, Cylinder, Disc3, Droplets, Factory,
  Coins, Fan, FileText, Fish, FlaskConical, Gauge, GraduationCap, Hand, HeartPulse, Hexagon, House, Layers, Leaf, Lightbulb, Magnet, Package, Plug, PlugZap, Radar, RadioTower, Ruler, Server, ShieldCheck, Shirt, Sprout, Square,
  SunMedium, Thermometer, ToggleLeft, TreePine, Triangle, TriangleAlert, UserRound, Utensils, Wind, Wrench, Zap,
} from 'lucide-react'
import { DrawingSheet, FloorPlan, IsometricPicture, ObliquePicture, ThreadAnswer } from './drawing/DrawingFigures'
import { SECTION_TASKS, findDrawingObject } from '../data/drawingPractice'
import { LESSON_DIAGRAMS } from '../data/lessonDiagrams'
import { hasModel } from '../data/modelLessons'
import { labsForLesson } from '../data/vrLabs'
import { gradeOfLessonId } from '../utils/grades'
import { BOX_VIEWS, VIEW_IDS } from '../simulations/projectionBox'
import { useAuthStore } from '../store'
import { fullSection, threeViews } from '../utils/drawingGeometry'
import { recordLocalLearningEvent } from '../utils/learningEvents'

const ProjectionBoxScene = lazy(() => import('./drawing/ProjectionBoxScene'))

// The shapes of the 3D lesson models, as small symbols
export const ICONS = {
  idea: Lightbulb, gear: Cog, chip: Cpu, house: House, sensor: Radar, bulb: Lightbulb, plant: Factory, generator: PlugZap, fan: Fan, cube: Box, sheet: FileText,
  layers: Layers, solar: SunMedium, board: CircuitBoard, robot: Bot, gauge: Gauge, shield: ShieldCheck, leaf: Leaf, person: UserRound, wave: AudioWaveform, plane: Square,
  screw: Bolt, nut: Hexagon, meter: Gauge, lathe: Cog, ingot: Package, shaft: Cylinder, coil: Magnet, tire: Disc3, warning: TriangleAlert, piston: Cylinder, pump: Droplets,
  radiator: Thermometer, tank: Container, disc: Disc3, spring: AudioWaveform, car: Car, tower: RadioTower, transformer: Zap, star: CircleDot, triangle: Triangle, turbine: Wind,
  cabinet: Server, socket: Plug, switch: ToggleLeft, battery: BatteryMedium, gate: Binary,
  // Used by the diagrams of grades 6 to 9 only
  food: Utensils, shirt: Shirt, sprout: Sprout, tree: TreePine, fish: Fish, hand: Hand, ruler: Ruler, wrench: Wrench, money: Coins, heart: HeartPulse, school: GraduationCap,
}

const Frame = ({ title, children }) => (
  <section className="panel p-4 sm:p-5" aria-label={title}>
    <h2 className="mb-3 text-lg font-bold text-slate-950">{title}</h2>
    {children}
  </section>
)

/** Lesson 9: press a direction to project the solid, then open the box into the drawing below. */
function ProjectionFigure({ lessonId }) {
  const userId = useAuthStore((state) => state.user?.id)
  const shape = findDrawingObject('gia-do')
  const views = useMemo(() => threeViews(shape), [shape])
  const [projected, setProjected] = useState([])
  const [active, setActive] = useState(null)
  const [fold, setFold] = useState(0)
  const [look] = useState({ from: 'free' })
  const [near, setNear] = useState(false)
  const host = useRef(null)
  const frame = useRef(0)

  // The 3D code is fetched when the figure comes near the screen, not with the page
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); observer.disconnect() } }, { rootMargin: '200px' })
    observer.observe(host.current)
    return () => { observer.disconnect(); cancelAnimationFrame(frame.current) }
  }, [])

  const used = () => {
    if (userId) recordLocalLearningEvent(userId, { lesson_id: Number(lessonId), event_type: 'simulation_opened', duration_seconds: 0 })
  }
  const turnTo = (target) => {
    cancelAnimationFrame(frame.current)
    const from = fold
    let start
    const step = (time) => {
      start ??= time
      const part = Math.min(1, (time - start) / 1200)
      setFold(from + (target - from) * part)
      if (part < 1) frame.current = requestAnimationFrame(step)
    }
    frame.current = requestAnimationFrame(step)
  }
  const project = (view) => {
    cancelAnimationFrame(frame.current)
    setFold(0)
    setActive(view)
    setProjected((current) => (current.includes(view) ? current : [...current, view]))
    used()
  }
  const toggle = () => {
    setActive(null)
    setProjected(VIEW_IDS)
    turnTo(fold > 0.5 ? 0 : 1)
    used()
  }
  const picture = <div className="grid h-full place-items-center p-4"><IsometricPicture shape={shape} label={shape.name} /></div>

  return (
    <Frame title="Hộp chiếu 3D">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0">
          {/* pan-y: a finger moving up or down scrolls the page, sideways turns the solid */}
          <div ref={host} className="h-72 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:h-80 [&_canvas]:![touch-action:pan-y]">
            {near ? <Suspense fallback={picture}><ProjectionBoxScene shape={shape} box projected={projected} active={active} fold={fold} look={look} label={`${shape.name} trong hộp chiếu`} /></Suspense> : picture}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {VIEW_IDS.map((view) => <button key={view} type="button" onClick={() => project(view)} className="min-h-11 rounded-md px-1 text-sm font-semibold text-white" style={{ background: BOX_VIEWS[view].colour }}>{projected.includes(view) ? '✓ ' : ''}{BOX_VIEWS[view].from.replace('Chiếu từ', 'Từ')}</button>)}
          </div>
          <button type="button" onClick={toggle} className="secondary-button mt-2 w-full">{fold > 0.5 ? 'Gập hộp lại' : 'Mở hộp thành bản vẽ'}</button>
          {active && <p role="status" className="mt-2 text-sm leading-6 text-slate-800"><strong>{BOX_VIEWS[active].label}.</strong> {BOX_VIEWS[active].rule}</p>}
        </div>
        <figure className="min-w-0">
          <DrawingSheet shape={shape} views={views} label="Ba hình chiếu của giá đỡ" />
          <figcaption className="text-center text-sm font-semibold text-slate-700">Ba hình chiếu của giá đỡ{gradeOfLessonId(lessonId) === 10 ? ' (Hình 9.10)' : ''}</figcaption>
        </figure>
      </div>
    </Frame>
  )
}

const Pair = ({ title, items }) => (
  <Frame title={title}>
    <div className="grid gap-5 sm:grid-cols-2">
      {items.map(([caption, picture]) => <figure key={caption} className="flex min-w-0 flex-col justify-end">{picture}<figcaption className="mt-2 text-center text-sm font-semibold text-slate-700">{caption}</figcaption></figure>)}
    </div>
  </Frame>
)

function SectionFigure() {
  const task = SECTION_TASKS.find((item) => item.id === 'cat-lo-bac')
  const { lines, hatch } = fullSection(task, task.cut)
  return <Pair title="Vật thể và hình cắt" items={[
    [task.name, <IsometricPicture key="solid" shape={task} label={task.name} />],
    ['Cắt đôi: phần gạch là vật liệu bị cắt', <DrawingSheet key="cut" shape={task} views={{ front: lines }} only="front" hatch={hatch} label={`Hình cắt của ${task.name}`} />],
  ]} />
}

function AxonometricFigure() {
  const shape = findDrawingObject('chu-l')
  return <Pair title="Hai loại hình chiếu trục đo" items={[
    ['Vuông góc đều', <IsometricPicture key="iso" shape={shape} arrow={false} label={`${shape.name}, trục đo vuông góc đều`} />],
    ['Xiên góc cân', <ObliquePicture key="oblique" shape={shape} label={`${shape.name}, trục đo xiên góc cân`} />],
  ]} />
}

const FIGURES = {
  '10-9': ProjectionFigure,
  '10-10': SectionFigure,
  '10-11': AxonometricFigure,
  '10-13': () => <Pair title="Cách vẽ ren" items={[['Ren ngoài', <ThreadAnswer key="shaft" kind="shaft" />], ['Ren trong', <ThreadAnswer key="hole" kind="hole" />]]} />,
  '8-2': ProjectionFigure,
  '8-5': () => <Frame title="Mặt bằng ngôi nhà"><FloorPlan /></Frame>,
  '10-15': () => <Frame title="Mặt bằng ngôi nhà"><FloorPlan /></Frame>,
}

/** What the lesson is about at a glance: the parts or steps named in it, in order. */
function StageDiagram({ model }) {
  const ordered = model.arrows !== false
  return (
    <Frame title={ordered ? 'Sơ đồ bài học' : 'Bài học có gì'}>
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {model.stages.map(([name, shape, note], index) => {
          const Icon = ICONS[shape] || CircuitBoard
          return (
            <li key={name} className="relative flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
              {ordered && <span className="absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-bold text-blue-800">{index + 1}</span>}
              {ordered && index + 1 < model.stages.length && <ArrowRight size={18} className="absolute right-2 top-2.5 text-slate-400" aria-hidden="true" />}
              <Icon size={36} strokeWidth={1.5} className="mt-3 text-blue-800" aria-hidden="true" />
              <strong className="mt-2 text-sm leading-5 text-slate-950">{name}</strong>
              <span className="mt-1 text-xs leading-5 text-slate-600">{note}</span>
            </li>
          )
        })}
      </ol>
    </Frame>
  )
}

/** The pictures at the head of a lesson: a figure of its own, its 3D model or lab, and its diagram. */
export default function LessonFigure({ lesson, lessonId, stageKey }) {
  const Figure = FIGURES[stageKey]
  const model = LESSON_DIAGRAMS[stageKey]
  const lab = labsForLesson(lessonId)[0]
  const links = [
    ...(hasModel(lessonId) ? [[`/lessons/${lessonId}/3d`, Cuboid, 'Mở mô hình 3D', 'Xoay, phóng to, cho chạy thử']] : []),
    ...(lab ? [[lab.to, FlaskConical, 'Vào phòng lab', lab.title]] : []),
  ]
  return (
    <div className="space-y-4">
      {Figure && <Figure lesson={lesson} lessonId={lessonId} />}
      {links.length > 0 && (
        <div className={`grid gap-3 ${links.length > 1 ? 'sm:grid-cols-2' : ''}`}>
          {links.map(([to, LinkIcon, title, line]) => (
            <Link key={to} to={to} className="flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-slate-950 transition hover:border-blue-700">
              <LinkIcon size={34} strokeWidth={1.5} className="shrink-0 text-blue-800" aria-hidden="true" />
              <span className="min-w-0 flex-1"><strong className="block text-lg font-bold leading-6">{title}</strong><span className="text-sm text-slate-600">{line}</span></span>
              <ArrowRight size={22} className="shrink-0" aria-hidden="true" />
            </Link>
          ))}
        </div>
      )}
      {model && <StageDiagram model={model} />}
    </div>
  )
}

import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { EYE, HOUSE, SKETCH_STEPS, TURN, VIEW_MISSIONS, project, sketchPoints, vanishingPoints, viewPoints, viewReached } from '../simulations/perspectiveLab'

const LESSON = 'Bài 12. Hình chiếu phối cảnh'
const LESSON_ID = 100205
const START = { eye: 3, turn: 15 }
const UNIT = 220 // focal length on the picture
const [W, D, H] = [HOUSE.width / 2, HOUSE.depth / 2, HOUSE.height]
const metres = (value) => `${value.toFixed(1).replace('.', ',')} m`

function Scene({ view }) {
  // The house stays in the middle of the frame; the horizon moves as the eye goes up or down
  const lift = project([0, 0, H / 2], view)[1]
  const at = (point) => { const [x, y] = project(point, view); return [x * UNIT, (lift - y) * UNIT] }
  const horizon = lift * UNIT
  const path = (points) => points.map((point) => at(point).map((value) => value.toFixed(1)).join(',')).join(' ')
  const vps = vanishingPoints(view)
  const [left, right] = view.turn === 0 ? [null, 0] : vps
  const rays = [
    ...(left === null ? [] : [[[-W, -D, 0], left], [[-W, -D, H], left]]),
    [[W, D, 0], right], [[W, D, H], right],
  ]
  // The front face, the right side and, from above, the roof
  const front = (u1, u2, h1, h2) => [[u1, -D, h1], [u2, -D, h1], [u2, -D, h2], [u1, -D, h2]]
  const side = (v1, v2, h1, h2) => [[W, v1, h1], [W, v2, h1], [W, v2, h2], [W, v1, h2]]
  const person = [-W - 0.9, -D, 0]
  const [px, foot] = at(person)
  const head = at([person[0], person[1], 1.6])[1]
  const tall = foot - head
  return (
    <svg role="img" aria-label={`Phối cảnh ngôi nhà: tầm mắt ${metres(view.eye)}, xoay ${view.turn} độ, ${vps.length} điểm tụ`} viewBox="-400 -175 680 320" className="w-full">
      <rect x="-400" y="-175" width="680" height="320" fill="#dbeafe" />
      <rect x="-400" y={horizon} width="680" height={Math.max(0, 145 - horizon)} fill="#dcfce7" />
      <g stroke="#0f172a" strokeWidth="2" strokeLinejoin="round">
        {view.eye > H && <polygon points={path([[-W, -D, H], [W, -D, H], [W, D, H], [-W, D, H]])} fill="#f59e0b" />}
        <polygon points={path(side(-D, D, 0, H))} fill="#cbd5e1" />
        <polygon points={path(front(-W, W, 0, H))} fill="#f8fafc" />
        <polygon points={path(front(-0.5, 0.5, 0, 2.1))} fill="#92400e" />
        <polygon points={path(front(-1.9, -0.9, 1, 2.1))} fill="#7dd3fc" /><polygon points={path(front(0.9, 1.9, 1, 2.1))} fill="#7dd3fc" />
        <polygon points={path(side(-1.6, -0.5, 1, 2.1))} fill="#7dd3fc" /><polygon points={path(side(0.5, 1.6, 1, 2.1))} fill="#7dd3fc" />
      </g>
      <g stroke="#7c3aed" fill="#7c3aed"><circle cx={px} cy={head + tall * 0.09} r={tall * 0.09} /><path d={`M${px} ${head + tall * 0.18}V${foot}`} strokeWidth={tall * 0.12} /></g>
      <g stroke="#c2410c" strokeWidth="1.2" strokeDasharray="6 4">{rays.map(([from, to], index) => { const [x, y] = at(from); return <line key={index} x1={x} y1={y} x2={to * UNIT} y2={horizon} /> })}</g>
      <line x1="-400" x2="280" y1={horizon} y2={horizon} stroke="#1d4ed8" strokeWidth="2" />
      <text x="-390" y={horizon < -150 ? horizon + 20 : horizon - 7} fontSize="19" fontWeight="600" fill="#1d4ed8">Đường chân trời</text>
      {vps.map((x) => {
        const inside = x * UNIT > -395 && x * UNIT < 275
        return inside
          ? <g key={x}><circle cx={x * UNIT} cy={horizon} r="6" fill="#c2410c" /><text x={x * UNIT} y={horizon + 24} textAnchor="middle" fontSize="19" fontWeight="700" fill="#9a3412">{x < 0 ? 'G′' : 'F′'}</text></g>
          : <text key={x} x={x < 0 ? -390 : 270} y={horizon + 24} textAnchor={x < 0 ? 'start' : 'end'} fontSize="19" fontWeight="700" fill="#9a3412">{x < 0 ? '← G′ ngoài khung' : 'F′ ngoài khung →'}</text>
      })}
    </svg>
  )
}

// Hình 12.6: the front view H′A′B′C′D′E′ stands on the picture, everything behind it runs to F′
const FRONT = { h: [60, 175], a: [165, 175], b: [165, 135], c: [105, 135], d: [105, 25], e: [60, 25] }
const VANISH = [360, 70]
const BACK = Object.fromEntries(Object.entries(FRONT).map(([key, [x, y]]) => [key, [x + (VANISH[0] - x) * 0.35, y + (VANISH[1] - y) * 0.35]]))
const poly = (points) => points.map((point) => point.join(',')).join(' ')

/** The L-shaped bracket after `done` of the six steps. */
function Sketch({ done }) {
  const line = (from, to, key, style) => <line key={key} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} {...style} />
  const helper = { stroke: '#94a3b8', strokeWidth: 1 }
  const finished = done === 6
  const edge = { fill: finished ? '#e2e8f0' : 'none', stroke: '#0f172a', strokeWidth: finished ? 2.6 : 1.2, strokeLinejoin: 'round' }
  return (
    <svg role="img" aria-label={`Giá chữ L, đã vẽ ${done} trên 6 bước`} viewBox="0 0 400 200" className="w-full bg-white">
      {done >= 1 && !finished && <><line x1="10" x2="390" y1={VANISH[1]} y2={VANISH[1]} stroke="#1d4ed8" strokeWidth="1.5" /><text x="12" y="64" fontSize="13" fill="#1d4ed8">t</text><text x="384" y="64" fontSize="13" fill="#1d4ed8">t</text></>}
      {done >= 4 && !finished && ['a', 'b', 'c', 'd'].map((key) => line(FRONT[key], VANISH, key, helper))}
      {done >= 5 && <g {...edge}><polygon points={poly([FRONT.a, FRONT.b, BACK.b, BACK.a])} /><polygon points={poly([FRONT.b, FRONT.c, BACK.c, BACK.b])} /><polygon points={poly([FRONT.c, FRONT.d, BACK.d, BACK.c])} /></g>}
      {done >= 3 && <polygon points={poly(Object.values(FRONT))} {...edge} fill={finished ? '#f8fafc' : 'none'} />}
      {done >= 3 && !finished && <text x={FRONT.a[0] - 2} y="191" fontSize="13" fill="#0f172a">A′</text>}
      {done >= 5 && !finished && <text x={BACK.a[0] + 4} y={BACK.a[1] + 14} fontSize="13" fill="#0f172a">I′</text>}
      {done >= 2 && !finished && <><circle cx={VANISH[0]} cy={VANISH[1]} r="4" fill="#c2410c" /><text x={VANISH[0] - 4} y="92" fontSize="14" fontWeight="700" fill="#9a3412">F′</text></>}
    </svg>
  )
}

/** The six steps in the textbook's order; `buttons` keeps the mixed order they are offered in. */
const buttons = [3, 0, 5, 2, 4, 1]
function SketchTask({ onDone }) {
  const [done, setDone] = useState(0)
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(false)
  const pick = (step) => {
    setWrong(step !== done)
    if (step === done) setDone(done + 1); else setMisses(misses + 1)
  }
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <section className="min-w-0 self-start overflow-hidden rounded-xl border border-slate-200"><Sketch done={done} /></section>
      <section className="panel min-w-0 space-y-3 self-start p-5">
        <h2 className="text-lg font-bold text-slate-950">Vẽ giá chữ L một điểm tụ: bấm các bước theo đúng thứ tự</h2>
        <div className="grid gap-2">
          {buttons.map((step) => <button key={step} type="button" disabled={step < done} onClick={() => pick(step)} className={`min-h-11 rounded-lg border-2 px-3 text-left text-sm font-semibold ${step < done ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white hover:border-slate-400'}`}>{step < done && `${step + 1}. `}{SKETCH_STEPS[step]}</button>)}
        </div>
        {wrong && <LabNotice>Chưa tới bước này. Nhìn hình xem còn thiếu gì.</LabNotice>}
        {done === 6 && <><LabNotice good>Đủ 6 bước như Hình 12.6.</LabNotice><button type="button" className="primary-button w-full" onClick={() => onDone(misses)}>Xem kết quả</button></>}
      </section>
    </div>
  )
}

function Slider({ label, value, shown, range, onChange, disabled }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      <span className="flex justify-between"><span>{label}</span><span>{shown}</span></span>
      <input type="range" aria-label={label} aria-valuetext={shown} disabled={disabled} min={range.min} max={range.max} step={range.step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="mt-2 h-8 w-full accent-blue-800" />
    </label>
  )
}

export default function PerspectiveLab() {
  const [index, setIndex] = useState(0)
  const [view, setView] = useState(START)
  const [state, setState] = useState('aim') // aim → missed → taken
  const [hinted, setHinted] = useState(false)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = VIEW_MISSIONS[index]
  const done = times.end !== null
  const taken = state === 'taken'
  const move = (key) => (value) => { setView({ ...view, [key]: value }); setState('aim') }
  const take = () => {
    if (viewReached(mission, view)) { setState('taken'); return }
    setState('missed'); setHinted(true)
  }
  const sketching = !done && !mission
  const finish = (misses) => {
    setRows([...rows, ['Vẽ giá chữ L', misses ? `${misses} lần nhầm` : 'Tự làm', '–', sketchPoints(misses)]])
    setTimes({ ...times, end: Date.now() })
  }
  const next = () => {
    const right = picked === mission.answer
    setRows([...rows, [mission.name, hinted ? 'Có gợi ý' : 'Tự làm', right ? 'Đúng' : 'Sai', viewPoints(hinted, right)]])
    setIndex(index + 1); setView(START); setState('aim'); setHinted(false); setPicked(null)
  }
  const restart = () => { setIndex(0); setView(START); setState('aim'); setHinted(false); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Máy ảnh phối cảnh" lesson={LESSON} lessonId={LESSON_ID}>{!done && <LabDots count={VIEW_MISSIONS.length + 1} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="perspective-camera" title="Máy ảnh phối cảnh" lesson={LESSON} lessonId={LESSON_ID} points={rows.reduce((sum, row) => sum + row[3], 0)} seconds={Math.round((times.end - times.start) / 1000)} head={['Nhiệm vụ', 'Cách làm', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : sketching ? <SketchTask onDone={finish} /> : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <section className="min-w-0 self-start overflow-hidden rounded-xl border border-slate-200"><Scene view={view} /></section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            <h2 className="text-lg font-bold text-slate-950">{mission.goal}</h2>
            <Slider label="Độ cao tầm mắt" value={view.eye} shown={metres(view.eye)} range={EYE} disabled={taken} onChange={move('eye')} />
            <Slider label="Xoay ngôi nhà" value={view.turn} shown={`${view.turn}°`} range={TURN} disabled={taken} onChange={move('turn')} />
            {state === 'missed' && <LabNotice>{mission.hint}</LabNotice>}
            {taken
              ? <LabQuestion text={mission.question} options={mission.options} answer={mission.answer} why={mission.why} picked={picked} onPick={setPicked} />
              : <button type="button" className="primary-button w-full" disabled={state === 'missed'} onClick={take}>Chụp</button>}
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>Tiếp theo</button>}
            <p className="text-xs text-slate-500">Người trong tranh cao 1,6 m.</p>
          </section>
        </div>
      )}
    </main>
  )
}

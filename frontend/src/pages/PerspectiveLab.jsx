import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { EYE, HOUSE, TURN, VIEW_MISSIONS, project, vanishingPoints, viewPoints, viewReached } from '../simulations/perspectiveLab'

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
          ? <g key={x}><circle cx={x * UNIT} cy={horizon} r="6" fill="#c2410c" /><text x={x * UNIT} y={horizon + 24} textAnchor="middle" fontSize="19" fontWeight="700" fill="#9a3412">F′</text></g>
          : <text key={x} x={x < 0 ? -390 : 270} y={horizon + 24} textAnchor={x < 0 ? 'start' : 'end'} fontSize="19" fontWeight="700" fill="#9a3412">{x < 0 ? '← F′ ngoài khung' : 'F′ ngoài khung →'}</text>
      })}
    </svg>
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
  const next = () => {
    const right = picked === mission.answer
    setRows([...rows, [mission.goal, hinted ? 'Có gợi ý' : 'Tự làm', right ? 'Đúng' : 'Sai', viewPoints(hinted, right)]])
    if (index + 1 === VIEW_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setView(START); setState('aim'); setHinted(false); setPicked(null)
  }
  const restart = () => { setIndex(0); setView(START); setState('aim'); setHinted(false); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Máy ảnh phối cảnh" lesson={LESSON} lessonId={LESSON_ID}>{!done && <LabDots count={VIEW_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="perspective-camera" title="Máy ảnh phối cảnh" lesson={LESSON} lessonId={LESSON_ID} points={rows.reduce((sum, row) => sum + row[3], 0)} seconds={Math.round((times.end - times.start) / 1000)} head={['Góc nhìn', 'Cách làm', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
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
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < VIEW_MISSIONS.length ? 'Góc nhìn tiếp theo' : 'Xem kết quả'}</button>}
            <p className="text-xs text-slate-500">Người trong tranh cao 1,6 m.</p>
          </section>
        </div>
      )}
    </main>
  )
}

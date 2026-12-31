import { useEffect, useRef, useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { STROKES, crankPin, engineFaults, pinHeight, strokePoints } from '../simulations/engineLab'

const LESSON = 'Bài 18. Nguyên lí làm việc của động cơ đốt trong'
const LESSON_ID = 110602
const EMPTY = { piston: null, intake: null, exhaust: null }

/** The cylinder cut open. `angle`: 0 at top dead centre, 720 for a whole cycle. */
function EnginePicture({ angle, setup, gas, spark }) {
  const [cx, cy] = [160, 300]
  const [px, py] = crankPin(angle)
  const top = cy - pinHeight(angle)
  const valve = (x, open, colour) => <g transform={`translate(0 ${open ? 16 : 0})`}><path d={`M${x} 22V66`} stroke="#334155" strokeWidth="5" /><path d={`M${x - 17} 74L${x - 6} 64H${x + 6}L${x + 17} 74Z`} fill={colour} stroke="#334155" strokeWidth="1.5" /></g>
  return (
    <svg role="img" aria-label="Động cơ bốn kì cắt dọc" viewBox="0 0 320 370" className="mx-auto max-h-[52vh] w-full">
      <path d="M20 40H100V74M220 74V40H300" fill="none" stroke="#94a3b8" strokeWidth="6" />
      <text x="24" y="28" fontSize="14" fontWeight="600" fill="#1d4ed8">Nạp</text><text x="264" y="28" fontSize="14" fontWeight="600" fill="#b91c1c">Thải</text>
      <rect x="103" y="76" width="114" height={Math.max(0, top - 24 - 76)} fill={gas} opacity="0.75" />
      <path d="M100 76V262M220 76V262" stroke="#334155" strokeWidth="6" /><path d="M97 74H113M207 74H223M147 74H173" stroke="#334155" strokeWidth="6" />
      {valve(130, setup.intake, '#60a5fa')}{valve(190, setup.exhaust, '#f87171')}
      <path d="M160 48V80" stroke="#0f172a" strokeWidth="6" />{spark && <path d="M160 82l-9 12h7l-5 14 16-18h-8l6-8Z" fill="#f59e0b" stroke="#b45309" />}
      <path d={`M${cx} ${top}L${cx + px} ${cy - py}`} stroke="#64748b" strokeWidth="13" strokeLinecap="round" />
      <rect x="104" y={top - 24} width="112" height="46" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="2" /><path d={`M104 ${top - 15}H216M104 ${top - 8}H216`} stroke="#334155" strokeWidth="2" /><circle cx={cx} cy={top} r="7" fill="#475569" />
      <circle cx={cx} cy={cy} r="58" fill="none" stroke="#e2e8f0" strokeWidth="3" /><path d={`M${cx} ${cy}L${cx + px} ${cy - py}`} stroke="#334155" strokeWidth="18" strokeLinecap="round" /><circle cx={cx} cy={cy} r="11" fill="#0f172a" /><circle cx={cx + px} cy={cy - py} r="7" fill="#e2e8f0" stroke="#334155" />
      <text x="232" y="118" fontSize="12" fill="#475569">ĐCT</text><text x="232" y="208" fontSize="12" fill="#475569">ĐCD</text><path d="M222 101H258M222 191H258" stroke="#94a3b8" strokeDasharray="4 3" />
    </svg>
  )
}

const Choice = ({ label, options, value, onChange, disabled }) => (
  <div role="group" aria-label={label}>
    <p className="text-sm font-bold text-slate-950">{label}</p>
    <div className="mt-1 grid grid-cols-2 gap-2">{options.map(([id, name]) => <button key={String(id)} type="button" disabled={disabled} aria-pressed={value === id} onClick={() => onChange(id)} className={`min-h-11 rounded-lg border-2 text-sm font-semibold ${value === id ? 'border-blue-700 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white hover:border-slate-400'}`}>{name}</button>)}</div>
  </div>
)

export default function EngineLab() {
  const [index, setIndex] = useState(0)
  const [setup, setSetup] = useState(EMPTY)
  const [angle, setAngle] = useState(0)
  const [state, setState] = useState('set') // set, wrong, moving, right
  const [misses, setMisses] = useState(0)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const frame = useRef(0)
  useEffect(() => () => cancelAnimationFrame(frame.current), [])
  const stroke = STROKES[index]
  const done = times.end !== null
  const ready = Object.values(setup).every((value) => value !== null)
  const faults = state === 'wrong' ? engineFaults(stroke, setup) : []
  const change = (part) => { setSetup({ ...setup, ...part }); setState('set') }

  const run = () => {
    if (engineFaults(stroke, setup).length) { setMisses(misses + 1); setState('wrong'); return }
    setState('moving')
    let start
    const step = (time) => {
      start ??= time
      const part = Math.min(1, (time - start) / 1600)
      setAngle(index * 180 + part * 180)
      if (part < 1) frame.current = requestAnimationFrame(step)
      else setState('right')
    }
    frame.current = requestAnimationFrame(step)
  }
  const next = () => {
    const right = picked === stroke.ask.answer
    setRows([...rows, [stroke.name, misses + 1, right ? 'Đúng' : 'Sai', strokePoints(misses, right)]])
    if (index + 1 === STROKES.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setSetup(EMPTY); setState('set'); setMisses(0); setPicked(null)
  }
  const restart = () => { setIndex(0); setSetup(EMPTY); setAngle(0); setState('set'); setMisses(0); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }
  const live = state === 'moving' || state === 'right'

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Chạy động cơ 4 kì" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : stroke.name}>{!done && <LabDots count={STROKES.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="four-stroke" title="Chạy động cơ 4 kì" lesson={LESSON} lessonId={LESSON_ID} points={rows.reduce((sum, row) => sum + row[3], 0)} seconds={Math.round((times.end - times.start) / 1000)} head={['Kì', 'Số lần thử', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 self-start p-4"><EnginePicture angle={angle} setup={setup} gas={live ? stroke.gas : '#e2e8f0'} spark={state === 'moving' && stroke.id === 'power' && angle < index * 180 + 40} /></section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            <h2 className="text-lg font-bold text-slate-950">{stroke.name}: đặt cho đúng rồi cho chạy</h2>
            <Choice label="Pít tông" options={[['down', '↓ Đi xuống'], ['up', '↑ Đi lên']]} value={setup.piston} onChange={(piston) => change({ piston })} disabled={live} />
            <Choice label="Xu páp nạp" options={[[true, 'Mở'], [false, 'Đóng']]} value={setup.intake} onChange={(intake) => change({ intake })} disabled={live} />
            <Choice label="Xu páp thải" options={[[true, 'Mở'], [false, 'Đóng']]} value={setup.exhaust} onChange={(exhaust) => change({ exhaust })} disabled={live} />
            {faults.length > 0 && <LabNotice good={false}>Động cơ chưa chạy. Xem lại: {faults.join(', ')}.</LabNotice>}
            {!live && <button type="button" className="primary-button w-full" disabled={!ready || state === 'wrong'} onClick={run}>Cho chạy</button>}
            {state === 'right' && <LabNotice good>{stroke.why}</LabNotice>}
            {state === 'right' && <LabQuestion {...stroke.ask} picked={picked} onPick={setPicked} />}
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < STROKES.length ? 'Kì tiếp theo' : 'Xem kết quả'}</button>}
          </section>
        </div>
      )}
    </main>
  )
}

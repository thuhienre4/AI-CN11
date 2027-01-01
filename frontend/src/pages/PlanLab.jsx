import { useMemo, useState } from 'react'
import { useLabLesson } from '../hooks/useLabLesson'
import { Check, X } from 'lucide-react'
import { LabDots, LabHeader, LabQuestion, LabResult } from '../components/lab/LabParts'
import { OPENINGS, PLAN_MISSIONS, checkPlan, planPoints, ruleTexts, wallSlots } from '../simulations/planLab'

const LESSON = 'Bài 15. Bản vẽ xây dựng'
const plain = (text) => text.replace(/ \((Hình|Vận dụng)[^)]*\)/g, '').replace(/Hình [\d.]+: /g, 'Thứ tự: ')
const withoutFigures = (mission) => ({ ...mission, name: plain(mission.name), ask: { ...mission.ask, why: plain(mission.ask.why) } })
const LESSON_ID = 100208
const SIZE = { door: 900, double: 1200, window: 1200 }

function Opening({ slot, kind }) {
  const half = SIZE[kind] / 2
  // Drawn along x at the origin, then moved and turned into the wall
  return (
    <g transform={`translate(${slot.x} ${slot.y}) rotate(${slot.vertical ? 90 : 0})`} fill="none" stroke="#0f172a" strokeWidth="35">
      <rect x={-half} y="-130" width={half * 2} height="260" fill="#fff" stroke="none" />
      {kind === 'window'
        ? <><rect x={-half} y="-100" width={half * 2} height="200" fill="#e0f2fe" /><path d={`M${-half} 0H${half}`} /></>
        : kind === 'double'
        ? <path d={`M${-half} 0V${-half}A${half} ${half} 0 0 1 0 0A${half} ${half} 0 0 1 ${half} ${-half}V0`} />
        : <><path d={`M${-half} 0V${-half * 2}`} strokeWidth="60" /><path d={`M${-half} ${-half * 2}A${half * 2} ${half * 2} 0 0 1 ${half} 0`} /></>}
    </g>
  )
}

function House({ mission, slots, placed, names, locked, onSlot }) {
  const right = Math.max(...mission.rooms.map(({ rect }) => rect[0] + rect[2]))
  const bottom = Math.max(...mission.rooms.map(({ rect }) => rect[1] + rect[3]))
  return (
    <svg role="group" aria-label={`Mặt bằng: ${mission.name}`} viewBox={`-1100 -1100 ${right + 2200} ${bottom + 2300}`} className="mx-auto max-h-[70vh] w-full touch-manipulation select-none">
      {mission.rooms.map(({ id, rect: [x, y, w, d] }) => <rect key={id} x={x} y={y} width={w} height={d} fill="#fff" stroke="#0f172a" strokeWidth="200" />)}
      {mission.rooms.map(({ id, name, rect: [x, y, w, d] }) => (
        <g key={id} textAnchor="middle" fill="#0f172a" className="pointer-events-none">
          <text x={x + w * (w > 2300 && w < 2700 ? 0.65 : 0.5)} y={y + 680} fontSize={w < 2700 ? 270 : 320} fontWeight="700">{name}</text>
          <text x={x + w * (w > 2300 && w < 2700 ? 0.65 : 0.5)} y={y + 1010} fontSize={w < 2700 ? 230 : 270} fill="#475569">{w} × {d}</text>
        </g>
      ))}
      {mission.open.map(([a, b]) => {
        const [one, two] = [a, b].map((id) => mission.rooms.find((room) => room.id === id).rect)
        return <path key={a + b} d={`M${two[0]} ${Math.max(one[1], two[1]) + 100}V${Math.min(one[1] + one[3], two[1] + two[3]) - 100}`} stroke="#fff" strokeWidth="220" />
      })}
      {slots.map((slot) => {
        const kind = placed[slot.id]
        const label = `Tường ${names(slot)}: ${OPENINGS.find((item) => item.id === kind)?.name.toLowerCase() || 'chưa có cửa'}`
        const press = () => onSlot(slot.id)
        return (
          <g key={slot.id} role="button" tabIndex={locked ? -1 : 0} aria-label={label} aria-disabled={locked} onClick={press} className={`group outline-none ${locked ? '' : 'cursor-pointer'}`}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press() } }}>
            {kind && <Opening slot={slot} kind={kind} />}
            {!kind && !locked && <circle cx={slot.x} cy={slot.y} r="230" fill="#fff7ed" stroke="#ea580c" strokeWidth="50" className="group-hover:fill-orange-200 group-focus-visible:fill-orange-300" />}
            {!kind && !locked && <path d={`M${slot.x - 110} ${slot.y}h220M${slot.x} ${slot.y - 110}v220`} stroke="#ea580c" strokeWidth="50" />}
            <rect x={slot.x - 600} y={slot.y - 600} width="1200" height="1200" fill="transparent" />
          </g>
        )
      })}
      <text x={right / 2} y={bottom + 900} textAnchor="middle" fontSize="300" fontWeight="600" fill="#475569">▲ Đường vào nhà · kích thước: mm</text>
    </svg>
  )
}

export default function PlanLab() {
  const [index, setIndex] = useState(0)
  const [tool, setTool] = useState('double')
  const [placed, setPlaced] = useState({})
  const [result, setResult] = useState(null)
  const [failed, setFailed] = useState(0)
  const [area, setArea] = useState(null)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  // The figure numbers are those of the grade 10 book
  const ownBook = Math.floor(useLabLesson(LESSON_ID).lessonId / 10000) === Math.floor(LESSON_ID / 10000)
  const mission = ownBook ? PLAN_MISSIONS[index] : withoutFigures(PLAN_MISSIONS[index])
  const slots = useMemo(() => wallSlots(mission.rooms, mission.open), [mission])
  const done = times.end !== null
  const passed = Boolean(result) && Object.values(result).every(Boolean)
  const roomName = (id) => (id === 'out' ? 'ngoài trời' : mission.rooms.find((room) => room.id === id).name.toLowerCase())
  const names = (slot) => {
    const twins = slots.filter((other) => other.rooms.join() === slot.rooms.join())
    return `${slot.rooms.map(roomName).join(' – ')}${twins.length > 1 ? ` (${twins.indexOf(slot) + 1})` : ''}`
  }
  const asked = mission.rooms.find((room) => room.id === mission.area.room)
  const right = (area === mission.area.answer ? 1 : 0) + (picked === mission.ask.answer ? 1 : 0)

  const press = (id) => {
    if (passed) return
    setPlaced({ ...placed, [id]: placed[id] === tool ? undefined : tool })
    setResult(null)
  }
  const check = () => {
    const outcome = checkPlan(mission, placed)
    setResult(outcome)
    if (!Object.values(outcome).every(Boolean)) setFailed(failed + 1)
  }
  const next = () => {
    setRows([...rows, [mission.name, failed + 1, `${right}/2`, planPoints(failed, right)]])
    if (index + 1 === PLAN_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setPlaced({}); setTool('double'); setResult(null); setFailed(0); setArea(null); setPicked(null)
  }
  const restart = () => { setIndex(0); setPlaced({}); setTool('double'); setResult(null); setFailed(0); setArea(null); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Mặt bằng ngôi nhà" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission.name}>{!done && <LabDots count={PLAN_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="floor-plan" title="Mặt bằng ngôi nhà" lesson={LESSON} lessonId={LESSON_ID} points={Math.round(rows.reduce((sum, row) => sum + row[3], 0) / rows.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Ngôi nhà', 'Số lần kiểm tra', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <section className="panel min-w-0 p-2 sm:p-4"><House mission={mission} slots={slots} placed={placed} names={names} locked={passed} onSlot={press} /></section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            {!passed && (
              <div role="group" aria-label="Chọn loại cửa rồi bấm dấu cộng trên tường" className="grid grid-cols-3 gap-2">
                {OPENINGS.map(({ id, name }) => <button key={id} type="button" aria-pressed={tool === id} onClick={() => setTool(id)} className={`grid min-h-20 place-items-center rounded-lg border-2 p-2 text-sm font-bold ${tool === id ? 'border-blue-700 bg-blue-50 text-blue-950' : 'border-slate-200 bg-white text-slate-800'}`}>
                  <svg aria-hidden="true" viewBox={id === 'window' ? '-700 -300 1400 600' : id === 'door' ? '-600 -1000 1200 1150' : '-700 -750 1400 900'} className="h-9"><Opening slot={{ x: 0, y: 0 }} kind={id} /></svg>{name}
                </button>)}
              </div>
            )}
            <ul className="space-y-2 text-sm font-semibold text-slate-800">
              {ruleTexts(mission).map(({ id, text }) => (
                <li key={id} className={`flex items-start gap-2 rounded-md px-3 py-2 ${!result ? 'bg-slate-100' : result[id] ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-800'}`}>
                  {result ? (result[id] ? <Check size={18} className="shrink-0" aria-label="đạt" /> : <X size={18} className="shrink-0" aria-label="chưa đạt" />) : <span aria-hidden="true">•</span>}{text}
                </li>
              ))}
            </ul>
            {!passed && <button type="button" className="primary-button w-full" disabled={Boolean(result) || !Object.values(placed).some(Boolean)} onClick={check}>Kiểm tra</button>}
            {passed && <LabQuestion text={`Diện tích ${asked.name.toLowerCase()} là bao nhiêu?`} options={mission.area.options} answer={mission.area.answer} picked={area} onPick={setArea}
              why={`${asked.rect.slice(2).map((side) => `${(side / 1000).toLocaleString('vi-VN')} m`).join(' × ')} = ${mission.area.options[mission.area.answer]} (tính theo trục tường).`} />}
            {area !== null && <LabQuestion {...mission.ask} picked={picked} onPick={setPicked} />}
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < PLAN_MISSIONS.length ? 'Ngôi nhà tiếp theo' : 'Xem kết quả'}</button>}
          </section>
        </div>
      )}
    </main>
  )
}

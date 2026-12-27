import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { JOINT, LINES, NUT_ROUNDS, PART_COUNT, THREAD_MISSIONS, checkLines, threadPoints } from '../simulations/threadLab'

const LESSON = 'Bài 13. Biểu diễn quy ước ren'
const LESSON_ID = 100206
const STAGES = THREAD_MISSIONS.length + NUT_ROUNDS.length + 1
const STYLE = {
  thick: { stroke: '#0f172a', strokeWidth: 0.9 }, thin: { stroke: '#0f172a', strokeWidth: 0.35 }, open: { stroke: '#0f172a', strokeWidth: 0.35 },
  dash: { stroke: '#0f172a', strokeWidth: 0.4, strokeDasharray: '2.4 1.4' },
}
const AXIS = { stroke: '#1f4e79', strokeWidth: 0.3, strokeDasharray: '6 1.5 1 1.5', fill: 'none' }
const FRAME = { stroke: '#0f172a', strokeWidth: 0.9, fill: 'none' }
// `open` leaves a quarter out, on any of the parts, so a wrong choice is seen as it is
const ring = (cx, cy, r, line) => (line === 'open' ? `M${cx} ${cy - r}A${r} ${r} 0 1 0 ${cx + r} ${cy}` : `M${cx} ${cy - r}A${r} ${r} 0 1 0 ${cx + 0.01} ${cy - r}`)

function ThreadDrawing({ mission, chosen, active, onPart }) {
  const inner = mission.id !== 'shaft'
  // Half heights of crest and root about the axis y = 28; the crest of a hole is the smaller one
  const [crest, root] = inner ? [11, 14] : [16, 13]
  const paths = {
    crest: `M10 ${28 - crest}H50M10 ${28 + crest}H50`,
    root: `M10 ${28 - root}H50M10 ${28 + root}H50`,
    limit: `M50 ${28 - Math.max(crest, root)}V${28 + Math.max(crest, root)}`,
    crestRing: ring(108, 28, crest, chosen.crestRing),
    rootRing: ring(108, 28, root, chosen.rootRing),
  }
  return (
    <svg role="group" aria-label={`Bản vẽ: ${mission.name}`} viewBox="0 0 134 58" className="w-full">
      <defs><pattern id="nut-hatch" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="2.6" stroke="#64748b" strokeWidth="0.35" /></pattern></defs>
      {mission.id === 'shaft' && <path d="M10 12V44M50 12H72V44H50" {...FRAME} />}
      {mission.id === 'hole' && <><path d="M10 6H72V17H10ZM10 39H72V50H10Z" fill="url(#nut-hatch)" /><rect x="10" y="6" width="62" height="44" {...FRAME} /><path d="M50 17H72M50 39H72" {...FRAME} /></>}
      {mission.id === 'hidden' && <><rect x="10" y="6" width="62" height="44" {...FRAME} /><path d="M50 17H72M50 39H72" fill="none" {...STYLE.dash} /></>}
      {inner && <circle cx="108" cy="28" r="22" {...FRAME} />}
      {mission.id === 'hidden' && <><circle cx="108" cy="28" r="11" {...FRAME} /><path d={ring(108, 28, 14, 'open')} fill="none" {...STYLE.thin} /></>}
      <path d="M5 28H77M83 28H133M108 3V53" {...AXIS} />
      {mission.parts.map(({ id, name }) => (
        <g key={id} className="cursor-pointer" onClick={() => onPart(id)}>
          <title>{name}</title>
          <path d={paths[id]} fill="none" stroke={active === id ? '#fdba74' : 'transparent'} strokeWidth="3" />
          <path d={paths[id]} fill="none" {...(chosen[id] ? STYLE[chosen[id]] : { stroke: '#94a3b8', strokeWidth: 0.5, strokeDasharray: '0.6 1.2' })} />
        </g>
      ))}
    </svg>
  )
}

export default function ThreadLab() {
  const [stage, setStage] = useState(0)
  const [chosen, setChosen] = useState({})
  const [active, setActive] = useState('crest')
  const [right, setRight] = useState(null)
  const [picked, setPicked] = useState(null)
  const [score, setScore] = useState({ lines: 0, nuts: 0, rows: [] })
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const done = times.end !== null
  const mission = THREAD_MISSIONS[stage]
  const round = mission ? null : NUT_ROUNDS[stage - THREAD_MISSIONS.length] || JOINT
  const lines = mission ? LINES.filter((line) => line.id !== 'open' || active === 'crestRing' || active === 'rootRing') : []

  const choose = (line) => {
    const updated = { ...chosen, [active]: line }
    setChosen(updated)
    setActive(mission.parts.find((part) => !updated[part.id])?.id || active)
  }
  const next = () => {
    const row = mission ? [mission.name, `${right.length}/${mission.parts.length} nét đúng`] : [round.bolt ? `Đai ốc cho ${round.bolt}` : 'Ren ăn khớp', picked === round.answer ? 'Đúng' : 'Sai']
    setScore({ lines: score.lines + (mission ? right.length : 0), nuts: score.nuts + (round && picked === round.answer ? 1 : 0), rows: [...score.rows, row] })
    if (stage + 1 === STAGES) { setTimes({ ...times, end: Date.now() }); return }
    setStage(stage + 1); setChosen({}); setActive('crest'); setRight(null); setPicked(null)
  }
  const restart = () => { setStage(0); setChosen({}); setActive('crest'); setRight(null); setPicked(null); setScore({ lines: 0, nuts: 0, rows: [] }); setTimes({ start: Date.now(), end: null }) }
  const nextButton = <button type="button" className="primary-button w-full" onClick={next}>{stage + 1 < STAGES ? 'Tiếp theo' : 'Xem kết quả'}</button>

  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <LabHeader title="Vẽ ren, chọn đai ốc" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission?.name || (round?.bolt ? 'Chọn đai ốc' : 'Ren ăn khớp')}>{!done && <LabDots count={STAGES} at={stage} />}</LabHeader>
      {done && <LabResult lab="thread-drawing" title="Vẽ ren, chọn đai ốc" lesson={LESSON} lessonId={LESSON_ID} points={threadPoints(score.lines, score.nuts)} seconds={Math.round((times.end - times.start) / 1000)} head={['Phần', `Kết quả (${score.lines}/${PART_COUNT} nét)`]} rows={score.rows} onRestart={restart} />}
      {!done && mission && (
        <section className="panel mt-4 space-y-4 p-4 sm:p-5">
          <ThreadDrawing mission={mission} chosen={chosen} active={right ? null : active} onPart={(id) => !right && setActive(id)} />
          <div role="group" aria-label="Phần của ren" className="flex flex-wrap gap-2">
            {mission.parts.map((part) => {
              const good = right?.includes(part.id)
              const line = LINES.find((item) => item.id === (right ? part.line : chosen[part.id]))
              return <button key={part.id} type="button" disabled={Boolean(right)} aria-pressed={!right && active === part.id} onClick={() => setActive(part.id)} className={`min-h-11 rounded-lg border-2 px-3 py-1 text-left text-sm font-semibold ${right ? (good ? 'border-emerald-600 bg-emerald-50' : 'border-red-500 bg-red-50') : active === part.id ? 'border-orange-500 bg-orange-50' : 'border-slate-200 bg-white'}`}>
                <span className="flex items-center gap-1">{part.name}{right && (good ? <Check size={16} aria-label="đúng" /> : <X size={16} aria-label="sai" />)}</span>{line && <span className="block text-xs font-normal text-slate-600">{right && !good ? 'phải là ' : ''}{line.name.toLowerCase()}</span>}
              </button>
            })}
          </div>
          {right ? <><LabNotice good={right.length === mission.parts.length}>{mission.why}</LabNotice>{nextButton}</> : (
            <>
              <div role="group" aria-label={`Chọn nét cho ${mission.parts.find((part) => part.id === active).name.toLowerCase()}`} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {lines.map((line) => <button key={line.id} type="button" aria-pressed={chosen[active] === line.id} onClick={() => choose(line.id)} className="grid min-h-16 place-items-center rounded-lg border-2 border-slate-200 bg-white p-2 text-sm font-semibold hover:border-slate-400">
                  <svg aria-hidden="true" viewBox="0 0 30 8" className="h-6 w-24"><path d={line.id === 'open' ? 'M15 1A3 3 0 1 0 18 4' : 'M2 4H28'} fill="none" {...STYLE[line.id]} /></svg>{line.name}
                </button>)}
              </div>
              <button type="button" className="primary-button w-full" disabled={mission.parts.some((part) => !chosen[part.id])} onClick={() => setRight(checkLines(mission, chosen))}>Kiểm tra</button>
            </>
          )}
        </section>
      )}
      {!done && round && (
        <section className="panel mx-auto mt-4 max-w-xl space-y-4 p-5">
          {round.bolt ? <svg role="img" aria-label={`Bu lông ghi kí hiệu ${round.bolt}`} viewBox="0 0 200 70" className="w-full">
            <path d="M12 12H46V58H12ZM12 26H46M12 44H46" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1.8" />
            <rect x="46" y="22" width="140" height="26" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.8" /><path d="M96 25.5H186M96 44.5H186" stroke="#0f172a" strokeWidth="0.7" /><path d="M96 22V48" stroke="#0f172a" strokeWidth="1.8" />
            <text x="141" y="39" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">{round.bolt}</text>
          </svg> : <svg role="img" aria-label="Ren trục và ren lỗ, chưa ăn khớp" viewBox="0 0 200 80" className="w-full">
            <path d="M10 28H78V52H10Z" fill="#d6c4a8" stroke="#0f172a" strokeWidth="1.8" /><path d="M34 31H78M34 49H78" stroke="#0f172a" strokeWidth="0.7" /><path d="M34 28V52" stroke="#0f172a" strokeWidth="1.8" />
            <path d="M104 8H190V31H104ZM104 49H190V72H104Z" fill="#dbe8b8" /><path d="M104 8H190V72H104ZM104 31H190M104 49H190M160 28V52" fill="none" stroke="#0f172a" strokeWidth="1.8" /><path d="M104 28H160M104 52H160" stroke="#0f172a" strokeWidth="0.7" />
            <path d="M4 40H196" stroke="#1f4e79" strokeWidth="0.7" strokeDasharray="10 3 2 3" />
          </svg>}
          <LabQuestion text={round.text || `Đai ốc nào lắp được với bu lông ${round.bolt}?`} options={round.options} answer={round.answer} why={round.why} picked={picked} onPick={setPicked} />
          {picked !== null && nextButton}
        </section>
      )}
    </main>
  )
}

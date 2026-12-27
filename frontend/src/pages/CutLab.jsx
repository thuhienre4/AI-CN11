import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CutScene from '../components/drawing/CutScene'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { ASK_POINTS, CUT_TASKS as tasks, HATCH_POINTS, PICK_POINTS, checkHatch, pictures } from '../simulations/cutLab'
import { joinLines } from '../utils/drawingGeometry'

const LESSON = 'Bài 10. Hình cắt và mặt cắt'
const LESSON_ID = 100203
const CELL = 34

/** Front-size grid: lines, hatching and, with `onCell`, cells to tap. */
function SectionPicture({ size: [cols, , rows], lines = {}, hatch = {}, wrong = {}, onCell, label }) {
  return (
    <svg role={onCell ? 'group' : undefined} aria-hidden={onCell ? undefined : true} aria-label={onCell ? label : undefined} viewBox={`-4 -4 ${cols * CELL + 8} ${rows * CELL + 8}`} className="mx-auto w-full touch-manipulation select-none" style={{ maxWidth: cols * CELL * 1.7 }}>
      <defs><pattern id="cut-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#c2410c" strokeWidth="2" /></pattern></defs>
      {Array.from({ length: cols * rows }, (_, index) => {
        const u = index % cols
        const v = Math.floor(index / cols)
        const key = `${u}:${v}`
        const box = { x: u * CELL, y: (rows - 1 - v) * CELL, width: CELL, height: CELL }
        const press = () => onCell(key)
        return (
          <g key={key}>
            {wrong[key] && <rect {...box} fill="#fecaca" />}
            {hatch[key] && <rect {...box} fill="url(#cut-hatch)" />}
            {onCell && <rect {...box} fill="transparent" stroke="#cbd5e1" role="button" tabIndex={0} aria-pressed={Boolean(hatch[key])} aria-label={`Ô cột ${u + 1}, hàng ${v + 1} từ dưới lên${wrong[key] ? ', chưa đúng' : ''}`} className="cursor-pointer hover:fill-orange-500/10" onClick={press} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); press() } }} />}
          </g>
        )
      })}
      {joinLines(lines).map((line) => <line key={`${line.keys[0]}${line.type}`} x1={line.u1 * CELL} y1={(rows - line.v1) * CELL} x2={line.u2 * CELL} y2={(rows - line.v2) * CELL} stroke="#0f172a" strokeWidth={line.type === 'hidden' ? 1.8 : 3.4} strokeDasharray={line.type === 'hidden' ? '7 5' : undefined} strokeLinecap={line.type === 'hidden' ? 'butt' : 'square'} pointerEvents="none" />)}
    </svg>
  )
}

const freshTask = { at: 0, step: 'cut', cells: {}, hatchCheck: null, hatchPoints: null, picked: null, answered: null }

export default function CutLab() {
  const [index, setIndex] = useState(0)
  const [work, setWork] = useState(freshTask)
  const [results, setResults] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const task = tasks[index]
  const choices = useMemo(() => pictures(task).sort(() => Math.random() - 0.5), [task])
  const done = times.end !== null

  const check = () => {
    const result = checkHatch(task, work.cells)
    setWork({ ...work, hatchCheck: result, hatchPoints: work.hatchPoints ?? result.points })
  }
  const pressCell = (key) => {
    if (work.hatchCheck?.correct) return
    const cells = { ...work.cells }
    if (cells[key]) delete cells[key]; else cells[key] = 'hatch'
    setWork({ ...work, cells, hatchCheck: null })
  }
  const next = () => {
    const pick = work.picked === 'section' ? PICK_POINTS : 0
    const ask = work.answered === task.ask.answer ? ASK_POINTS : 0
    setResults([...results, [task.name, `${work.hatchPoints}/${HATCH_POINTS}`, `${pick}/${PICK_POINTS}`, `${ask}/${ASK_POINTS}`, work.hatchPoints + pick + ask]])
    if (index + 1 === tasks.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1)
    setWork(freshTask)
  }
  const restart = () => { setIndex(0); setWork(freshTask); setResults([]); setTimes({ start: Date.now(), end: null }) }
  const wrong = Object.fromEntries((work.hatchCheck?.extra || []).map((key) => [key, true]))

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Xưởng cắt vật thể" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : task.name}>{!done && <LabDots count={tasks.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="cut-workshop" title="Xưởng cắt vật thể" lesson={LESSON} lessonId={LESSON_ID} points={Math.round(results.reduce((sum, row) => sum + row[4], 0) / results.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Vật thể', 'Tô mặt cắt', 'Chọn hình cắt', 'Câu hỏi', 'Tổng']} rows={results} onRestart={restart}>
          <Link to="/drawing-practice?tab=section&lesson=10" className="secondary-button">Tự vẽ hình cắt</Link>
        </LabResult>
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="min-w-0">
            <div className="h-[44vh] min-h-[300px] overflow-hidden rounded-xl border border-slate-200 bg-slate-100 lg:h-[56vh]"><CutScene task={task} at={work.at} label={`${task.name}. ${task.note}`} /></div>
          </section>
          <section className="panel min-w-0 space-y-4 p-5">
            {work.step === 'cut' && (
              <>
                <h2 className="text-lg font-bold text-slate-950"><label htmlFor="knife">Kéo dao cắt tới giữa vật</label></h2>
                <input id="knife" type="range" min="0" max={task.size[1] - 1} value={work.at} onChange={(event) => setWork({ ...work, at: Number(event.target.value) })} className="w-full accent-orange-700" />
                <div className="flex justify-between text-xs text-slate-600"><span>Phía trước</span><span>Phía sau</span></div>
                <button type="button" className="primary-button" disabled={work.at !== task.cut} onClick={() => setWork({ ...work, step: 'hatch' })}>Cắt tại đây</button>
              </>
            )}
            {work.step === 'hatch' && (
              <>
                <h2 className="text-lg font-bold text-slate-950">Tô phần vật liệu bị cắt</h2>
                <SectionPicture size={task.size} hatch={work.cells} wrong={wrong} onCell={pressCell} label="Lưới mặt trước, bấm ô để gạch vật liệu" />
                {work.hatchCheck && <LabNotice good={work.hatchCheck.correct}>{work.hatchCheck.correct ? 'Đúng hết!' : `Thiếu ${work.hatchCheck.missing.length} ô, thừa ${work.hatchCheck.extra.length} ô. ${task.hint}`}</LabNotice>}
                {work.hatchCheck?.correct
                  ? <button type="button" className="primary-button" onClick={() => setWork({ ...work, step: 'pick' })}>Tiếp tục</button>
                  : <button type="button" className="primary-button" disabled={!Object.keys(work.cells).length || Boolean(work.hatchCheck)} onClick={check}>Kiểm tra</button>}
              </>
            )}
            {work.step === 'pick' && (
              <>
                <h2 className="text-lg font-bold text-slate-950">Đâu là hình cắt?</h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {choices.map((choice, position) => {
                    const state = work.picked && (choice.id === 'section' ? 'border-emerald-600 bg-emerald-50' : choice.id === work.picked ? 'border-red-500 bg-red-50' : 'border-slate-200')
                    return <button key={choice.id} type="button" aria-label={`Hình ${'ABC'[position]}`} disabled={Boolean(work.picked)} onClick={() => setWork({ ...work, picked: choice.id })} className={`rounded-lg border-2 bg-white p-3 ${state || 'border-slate-300 hover:border-blue-600'}`}><SectionPicture size={task.size} lines={choice.lines} hatch={choice.hatch} /><span className="mt-1 block text-sm font-bold">{'ABC'[position]}</span></button>
                  })}
                </div>
                {work.picked && (
                  <>
                    <LabNotice good={work.picked === 'section'}>{work.picked !== 'section' && <>{choices.find((choice) => choice.id === work.picked).note}<br /></>}{choices.find((choice) => choice.id === 'section').note}</LabNotice>
                    <LabQuestion {...task.ask} picked={work.answered} onPick={(answered) => setWork({ ...work, answered })} />
                    {work.answered !== null && <button type="button" className="primary-button" onClick={next}>{index + 1 < tasks.length ? 'Vật tiếp theo' : 'Xem kết quả'}</button>}
                  </>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}

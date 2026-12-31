import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from './LabParts'
import { missionPoints } from '../../simulations/thcsLabs'

/** Runs a list of missions: the bench does the work, then one question, then the next mission, then the score.
 * `bench({ mission, solved, solve, miss, foot })` draws the picture and the controls; it calls `solve(summary)` once
 * the work is right and `miss()` for each wrong try, and shows `foot` under its controls. */
export default function MissionLab({ lab, title, lessonId, missions, bench: Bench, note }) {
  const [run, setRun] = useState(0)
  const [index, setIndex] = useState(0)
  const [misses, setMisses] = useState(0)
  const [summary, setSummary] = useState(null)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = missions[index]
  const solved = summary !== null
  const done = times.end !== null

  const next = () => {
    const right = !mission.ask || picked === mission.ask.answer
    setRows([...rows, [mission.name, summary, misses + 1, missionPoints(misses, right)]])
    if (index + 1 === missions.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setMisses(0); setSummary(null); setPicked(null)
  }
  const restart = () => {
    setRun(run + 1); setIndex(0); setMisses(0); setSummary(null); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null })
  }
  const foot = (
    <>
      {solved && mission.ask && <LabQuestion {...mission.ask} picked={picked} onPick={setPicked} />}
      {solved && (!mission.ask || picked !== null) && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < missions.length ? 'Tiếp theo' : 'Xem kết quả'}</button>}
      {note && <p className="text-xs leading-5 text-slate-600">{note}</p>}
    </>
  )
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title={title} lessonId={lessonId} task={done ? '' : mission.name}>{!done && <LabDots count={missions.length} at={index} />}</LabHeader>
      {done
        ? <LabResult lab={lab} title={title} lessonId={lessonId} points={Math.round(rows.reduce((sum, row) => sum + row[3], 0) / rows.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Nhiệm vụ', 'Kết quả', 'Số lần thử', 'Điểm']} rows={rows} onRestart={restart} />
        : <div className="mt-4 grid gap-4 lg:grid-cols-2"><Bench key={`${run}-${mission.id}`} mission={mission} solved={solved} solve={setSummary} miss={() => setMisses((count) => count + 1)} foot={foot} /></div>}
    </main>
  )
}

export const BenchPicture = ({ children }) => <section className="panel min-w-0 self-start p-4">{children}</section>

export function BenchPanel({ mission, children }) {
  return (
    <section className="panel min-w-0 space-y-4 self-start p-5">
      <div><h2 className="text-lg font-bold text-slate-950">{mission.name}</h2>{mission.task && <p className="mt-1 text-slate-700">{mission.task}</p>}</div>
      {children}
    </section>
  )
}

/** A row of buttons of which one, or several, are pressed. */
export function Choices({ label, options, value, onChange, disabled, wide }) {
  const chosen = (id) => (Array.isArray(value) ? value.includes(id) : value === id)
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm font-semibold text-slate-700">{label}</p>
      <div className={wide ? 'grid gap-2' : 'flex flex-wrap gap-2'}>
        {options.map(([id, text]) => (
          <button key={id} type="button" disabled={disabled} aria-pressed={chosen(id)} onClick={() => onChange(id)}
            className={`min-h-11 rounded-lg border-2 px-3 text-sm font-semibold ${wide ? 'text-left' : ''} ${chosen(id) ? 'border-blue-700 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white text-slate-800 hover:border-blue-400'} disabled:cursor-not-allowed`}>{text}</button>
        ))}
      </div>
    </div>
  )
}

/** The check button and what came of the last check. */
export function CheckWork({ label = 'Kiểm tra', problems, solved, good, onCheck, disabled }) {
  return (
    <>
      {!solved && <button type="button" className="primary-button w-full" disabled={disabled} onClick={onCheck}>{label}</button>}
      {solved ? <LabNotice good>{good}</LabNotice> : problems?.length > 0 && <LabNotice><ul className="space-y-1">{problems.map((text) => <li key={text}>{text}</li>)}</ul></LabNotice>}
    </>
  )
}

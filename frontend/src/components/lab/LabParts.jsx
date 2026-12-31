import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Printer, RotateCcw } from 'lucide-react'
import { useAuthStore } from '../../store'
import { printLabSlip } from '../../utils/drawingPaper'
import { useLabLesson } from '../../hooks/useLabLesson'
import { useLabOpened } from '../../hooks/useLabOpened'
import { recordLocalLearningEvent } from '../../utils/learningEvents'

export const clock = (seconds) => `${Math.floor(seconds / 60)} phút ${seconds % 60} giây`
export const PASS_POINTS = 70

export function LabHeader({ title, lesson: ownLesson, lessonId: ownId, task, children }) {
  const { lessonId, title: lesson } = useLabLesson(ownId, ownLesson)
  useLabOpened(lessonId)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <Link to="/vr-lab" aria-label="Các phòng lab" title="Các phòng lab" className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"><ArrowLeft size={18} /></Link>
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-950">{title}</h1>
          <p className="text-sm text-slate-600"><Link to={`/lessons/${lessonId}`} className="font-semibold text-blue-800 hover:underline">{lesson}</Link>{task && ` · ${task}`}</p>
        </div>
      </div>
      {children}
    </div>
  )
}

/** Dots for the missions of a lab: done, current, ahead. */
export function LabDots({ count, at }) {
  return (
    <div role="img" aria-label={`Nhiệm vụ ${Math.min(at + 1, count)} trên ${count}`} className="flex gap-1.5">
      {Array.from({ length: count }, (_, index) => <span key={index} className={`h-2.5 w-8 rounded-full ${index < at ? 'bg-emerald-600' : index === at ? 'bg-slate-900' : 'bg-slate-300'}`} />)}
    </div>
  )
}

export const LabNotice = ({ good, children }) => (
  <div role="status" className={`rounded-lg border p-3 text-sm leading-6 ${good ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-900'}`}>{children}</div>
)

/** One quick question. `picked` is the index chosen, or null while it is open. */
export function LabQuestion({ text, options, answer, why, picked, onPick }) {
  const open = picked === null
  return (
    <div role="group" aria-label={text} className="space-y-2">
      <p className="font-bold text-slate-950">{text}</p>
      <div className="grid gap-2">
        {options.map((option, index) => <button key={option} type="button" disabled={!open} aria-pressed={picked === index} onClick={() => onPick(index)} className={`min-h-11 rounded-lg border-2 px-3 text-left text-sm font-semibold ${!open && index === answer ? 'border-emerald-600 bg-emerald-50' : picked === index ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-400'}`}>{option}</button>)}
      </div>
      {!open && <LabNotice good={picked === answer}>{picked === answer ? 'Đúng. ' : `Đáp án: ${options[answer]}. `}{why}</LabNotice>}
    </div>
  )
}

/** Score, table, print slip and retry. Records the run once in the student's progress. */
export function LabResult({ lab, title, lesson: ownLesson, lessonId: ownId, points, seconds, head, rows, mode = 'guided', onRestart, children }) {
  const user = useAuthStore((state) => state.user)
  const { lessonId, title: lesson } = useLabLesson(ownId, ownLesson)
  const passed = points >= PASS_POINTS
  const recorded = useRef(false)
  useEffect(() => {
    if (recorded.current) return
    recorded.current = true
    recordLocalLearningEvent(user?.id, {
      lesson_id: lessonId, event_type: 'simulation_completed', duration_seconds: seconds, score: points,
      payload: { lab, mode, passed, rows },
    })
  }, [lab, lessonId, mode, passed, points, rows, seconds, user?.id])

  const print = () => printLabSlip({
    title: `Phiếu kết quả: ${title}`, subtitle: `Công nghệ ${Math.floor(lessonId / 10000)} · ${lesson}`,
    facts: [
      ['Học sinh', user?.full_name || user?.username || ''], ['Lớp', user?.student_class || ''], ['Ngày làm', new Date().toLocaleString('vi-VN')],
      ['Thời gian', clock(seconds)], ['Điểm', `${points}/100 (${passed ? 'Đạt' : 'Chưa đạt'})`],
    ],
    head, rows,
  })
  return (
    <section className="panel mx-auto mt-4 max-w-2xl p-6">
      <div className="flex items-center gap-4">
        <p className={`grid h-20 w-20 shrink-0 place-items-center rounded-full text-3xl font-bold text-white ${passed ? 'bg-emerald-600' : 'bg-amber-600'}`}>{points}</p>
        <div><h2 className="text-2xl font-bold text-slate-950">{points}/100 điểm · {passed ? 'Đạt' : 'Chưa đạt'}</h2><p className="text-sm text-slate-600">{clock(seconds)}</p></div>
      </div>
      <table className="mt-4 w-full text-left text-sm">
        <thead><tr className="border-b border-slate-300 text-slate-600">{head.map((cell) => <th key={cell} className="py-2 pr-2">{cell}</th>)}</tr></thead>
        <tbody>{rows.map((row) => <tr key={row[0]} className="border-b border-slate-100">{row.map((cell, index) => <td key={head[index]} className={`py-2 pr-2 ${index ? '' : 'font-semibold'}`}>{cell}</td>)}</tr>)}</tbody>
      </table>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="primary-button" onClick={onRestart}><RotateCcw size={16} className="mr-2" />Làm lại</button>
        <button type="button" className="secondary-button" onClick={print}><Printer size={16} className="mr-2" />In phiếu nộp cô</button>
        {children}
      </div>
    </section>
  )
}

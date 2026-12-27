import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Printer } from 'lucide-react'
import ChoiceQuestion from '../components/ChoiceQuestion'
import GradeTabs from '../components/GradeTabs'
import LessonPicker from '../components/LessonPicker'
import { useAuthStore } from '../store'
import { printTestPaper } from '../utils/drawingPaper'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { drawEvenly, lessonsWithQuestions, questionsOfLesson } from '../utils/lessonChoice'
import { canDraftAsTeacher } from '../utils/roles'

const SIZES = [10, 20, 30, 40]

export default function LessonTest() {
  const user = useAuthStore((state) => state.user)
  const teacher = canDraftAsTeacher(user)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const [ticked, setTicked] = useState([])
  const [size, setSize] = useState(10)
  const [items, setItems] = useState(null)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const lessons = useMemo(() => lessonsWithQuestions(grade), [grade])
  const chosen = lessons.filter((lesson) => ticked.includes(lesson.id))
  const groups = useMemo(() => lessons.filter((lesson) => ticked.includes(lesson.id)).map(questionsOfLesson), [lessons, ticked])
  const available = groups.flat().length
  const scope = `Công nghệ ${grade} · ${chosen.map((lesson) => `Bài ${lesson.number}`).join(', ')}`

  const start = () => {
    setItems(drawEvenly(groups, size))
    setAnswers({})
    setSubmitted(false)
    window.scrollTo(0, 0)
  }

  if (!items) {
    return (
      <main className="page-container">
        <div className="mx-auto max-w-2xl">
          <Link to="/practice-bank" className="text-sm font-semibold text-blue-700 hover:underline">← {teacher ? 'Kho đề' : 'Luyện tập'}</Link>
          <h1 className="mb-4 mt-2 text-2xl font-bold text-slate-950">Tự chọn bài</h1>
          <GradeTabs value={grade} onChange={(value) => { setGrade(value); setTicked([]); rememberGrade(user, value) }} />
          <LessonPicker lessons={lessons} value={ticked} onChange={setTicked} />
          <div role="group" aria-label="Số câu" className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-semibold">Số câu</span>
            {SIZES.map((value) => (
              <button key={value} type="button" aria-pressed={size === value} onClick={() => setSize(value)} className={`min-h-11 min-w-11 rounded-lg border px-3 font-semibold ${size === value ? 'border-blue-700 bg-blue-50 text-blue-900' : 'border-slate-300 bg-white'}`}>{value}</button>
            ))}
          </div>
          {available > 0 && available < size && <p className="mt-2 text-sm text-slate-600">Các bài đã chọn có {available} câu; đề sẽ có {available} câu.</p>}
          <button type="button" className="primary-button mt-5" disabled={!available} onClick={start}>Tạo đề</button>
        </div>
      </main>
    )
  }

  const right = items.filter((item) => answers[item.key] === item.correct).length
  return (
    <main className="page-container">
      <header className="sticky top-20 z-20 mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-black text-slate-950">Đề {items.length} câu</h1>
          <p className="truncate text-xs text-slate-600">{scope}</p>
        </div>
        {teacher && <button type="button" className="secondary-button inline-flex items-center gap-2" onClick={() => printTestPaper({ title: `Đề kiểm tra Công nghệ ${grade}`, scope, items })}><Printer size={18} aria-hidden="true" /> In đề và đáp án</button>}
        {submitted
          ? <p role="status" className="text-xl font-black text-blue-700">{(right / items.length * 10).toFixed(1).replace('.', ',')} điểm · đúng {right}/{items.length}</p>
          : <button type="button" className="primary-button" onClick={() => { setSubmitted(true); window.scrollTo(0, 0) }}>Nộp bài ({Object.keys(answers).length}/{items.length})</button>}
      </header>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" className="secondary-button" onClick={start}>Đề khác</button>
        <button type="button" className="secondary-button" onClick={() => setItems(null)}>Chọn lại bài</button>
      </div>
      <div className="grid gap-3">
        {items.map((item, index) => (
          <ChoiceQuestion key={item.key} item={item} number={index + 1} value={answers[item.key]} reviewing={submitted} onChoose={(option) => setAnswers((current) => ({ ...current, [item.key]: option }))} />
        ))}
      </div>
    </main>
  )
}

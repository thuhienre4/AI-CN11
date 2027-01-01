import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ExamPaper, { points } from '../components/assessment/ExamPaper'
import LessonPicker from '../components/LessonPicker'
import { scoreChapterExam } from '../data/chapterExams'
import { MIN_LESSONS, PERIODS, TESTS_PER_PERIOD, buildThcsExam, examMatrix, numberOfLesson, periodLessons } from '../data/thcsExams'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { isThcs } from '../utils/grades'
import { gradeLessons } from '../utils/lessonChoice'
import { MODULES, isModule, useModule } from '../utils/modules'
import { canActAsTeacher } from '../utils/roles'

const SECONDS = 45 * 60
const EMPTY = { choice: {}, truth: {}, essay: {} }
const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

function Tabs({ label, items, value, onChange }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-20 text-sm font-semibold text-slate-700">{label}</span>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {items.map(({ id, label: text }) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)} className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${id === value ? 'border-blue-800 bg-blue-800 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-700'}`}>{text}</button>
        ))}
      </div>
    </div>
  )
}

function Matrix({ exam, titles }) {
  const rows = examMatrix(exam)
  const sum = (key) => rows.reduce((total, row) => total + row[key], 0)
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead className="bg-slate-50 text-xs text-slate-600"><tr>{['Bài', 'Nhiều lựa chọn: Biết', 'Nhiều lựa chọn: Hiểu', 'Đúng – sai', 'Tự luận', 'Điểm'].map((name) => <th key={name} className="px-3 py-2">{name}</th>)}</tr></thead>
        <tbody>
          {rows.map((row) => <tr key={row.lesson} className="border-t border-slate-100"><td className="px-3 py-2">{titles.get(row.lesson)}</td><td className="px-3 py-2">{row.B || '–'}</td><td className="px-3 py-2">{row.H || '–'}</td><td className="px-3 py-2">{row.truth || '–'}</td><td className="px-3 py-2">{row.essays || '–'}</td><td className="px-3 py-2 font-semibold">{points(row.points)}</td></tr>)}
          <tr className="border-t-2 border-slate-300 font-semibold"><td className="px-3 py-2">Tổng</td><td className="px-3 py-2">{sum('B')}</td><td className="px-3 py-2">{sum('H')}</td><td className="px-3 py-2">{sum('truth')}</td><td className="px-3 py-2">{sum('essays')}</td><td className="px-3 py-2">{points(sum('points'))}</td></tr>
        </tbody>
      </table>
      <p className="px-3 py-2 text-sm text-slate-600">Biết 4 điểm, Hiểu 3 điểm, Vận dụng 3 điểm.</p>
    </div>
  )
}

/** Term tests of grades 6 to 9. First the grade, the term and the test number; then the test itself. */
export default function ThcsExam() {
  const user = useAuthStore((state) => state.user)
  const teacher = canActAsTeacher(user)
  const [params] = useSearchParams()
  const asked = Number(params.get('grade'))
  const [grade, setGrade] = useState(() => { const own = startingGrade(user); return isThcs(asked) ? asked : isThcs(own) ? own : 6 })
  const [period, setPeriod] = useState('gk1')
  const [number, setNumber] = useState(1)
  const { moduleId, setModule } = useModule()
  // Lesson ids a teacher ticked in place of the suggested ones
  const [ticked, setTicked] = useState(null)
  const [exam, setExam] = useState(null)
  const [answers, setAnswers] = useState(EMPTY)
  const [submitted, setSubmitted] = useState(false)
  const [showKey, setShowKey] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(SECONDS)
  const [failed, setFailed] = useState(false)

  // A module of grade 9 that the class does not study is not offered
  const lessons = useMemo(() => gradeLessons(grade).filter((lesson) => { const course = Math.floor(lesson.id / 100); return !isModule(course) || course === moduleId }), [grade, moduleId])
  const titles = useMemo(() => new Map(lessons.map((lesson) => [numberOfLesson(lesson), lesson.title])), [lessons])
  const suggested = periodLessons(grade, period, moduleId)
  const covered = ticked ? lessons.filter((lesson) => ticked.includes(lesson.id)).map(numberOfLesson) : suggested
  const periodName = PERIODS.find((item) => item.id === period).label

  useEffect(() => {
    if (!exam || submitted) return undefined
    const timer = setInterval(() => setSecondsLeft((left) => Math.max(left - 1, 0)), 1000)
    return () => clearInterval(timer)
  }, [exam, submitted])
  useEffect(() => { if (secondsLeft === 0) setSubmitted(true) }, [secondsLeft])

  const start = async () => {
    setFailed(false)
    try {
      const built = await buildThcsExam({ grade, lessons: covered, number })
      setAnswers(EMPTY); setSubmitted(false); setShowKey(false); setSecondsLeft(SECONDS)
      setExam(built)
      window.scrollTo(0, 0)
    } catch { setFailed(true) }
  }
  const back = () => { setExam(null); window.scrollTo(0, 0) }

  if (!exam) {
    return (
      <main className="page-container">
        <div className="mx-auto max-w-3xl">
          <Link to="/practice-bank" className="text-sm font-semibold text-blue-700 hover:underline">← {teacher ? 'Kho đề' : 'Luyện tập'}</Link>
          <h1 className="mb-5 mt-2 text-2xl font-bold text-slate-950">Đề giữa kì, cuối kì</h1>
          <div className="space-y-4">
            <Tabs label="Lớp" items={[6, 7, 8, 9].map((id) => ({ id, label: `Lớp ${id}` }))} value={grade} onChange={(value) => { setGrade(value); setTicked(null); rememberGrade(user, value) }} />
            <Tabs label="Kì" items={PERIODS} value={period} onChange={(value) => { setPeriod(value); setTicked(null) }} />
            {grade === 9 && <Tabs label="Mô đun" items={MODULES.map(({ courseId, label }) => ({ id: courseId, label }))} value={moduleId} onChange={(value) => { setModule(value); setTicked(null) }} />}
            <Tabs label="Đề số" items={Array.from({ length: TESTS_PER_PERIOD }, (_, index) => ({ id: index + 1, label: String(index + 1) }))} value={number} onChange={setNumber} />
          </div>
          <section className="panel mt-5 p-4">
            <h2 className="font-bold text-slate-950">Phạm vi: {covered.length} bài</h2>
            {!ticked && <ul className="mt-2 list-disc pl-5 text-sm leading-7 text-slate-700">{covered.map((lesson) => <li key={lesson}>{titles.get(lesson)}</li>)}</ul>}
            {teacher && (ticked
              ? <><LessonPicker lessons={lessons} value={ticked} onChange={setTicked} hint={`Tích từ ${MIN_LESSONS} bài`} /><button type="button" className="mt-2 text-sm font-semibold text-blue-800 underline" onClick={() => setTicked(null)}>Dùng phạm vi gợi ý</button></>
              : <button type="button" className="mt-3 text-sm font-semibold text-blue-800 underline" onClick={() => setTicked(lessons.filter((lesson) => suggested.includes(numberOfLesson(lesson))).map((lesson) => lesson.id))}>Đổi bài theo kế hoạch của trường</button>)}
          </section>
          <p className="mt-4 text-sm text-slate-600">45 phút: 12 câu nhiều lựa chọn, 4 câu đúng – sai, 2 câu tự luận. Cùng lớp, kì, phạm vi và số đề thì cả lớp có cùng câu hỏi.</p>
          {covered.length < MIN_LESSONS && <p role="alert" className="mt-2 text-sm font-semibold text-amber-900">Cần ít nhất {MIN_LESSONS} bài để đủ câu cho đề.</p>}
          {failed && <p role="alert" className="mt-2 text-sm font-semibold text-rose-800">Chưa tải được đề. Kiểm tra mạng rồi bấm lại.</p>}
          <button type="button" className="primary-button mt-4" disabled={covered.length < MIN_LESSONS} onClick={start}>{teacher ? 'Mở đề' : 'Làm bài'}</button>
        </div>
      </main>
    )
  }

  const result = submitted ? scoreChapterExam(exam, answers) : null
  const own = ticked ? 'theo bài đã chọn' : periodName.replace(/^./, (letter) => letter.toLowerCase())
  return (
    <main className="page-container">
      <button type="button" className="text-sm font-semibold text-blue-700 hover:underline print:hidden" onClick={back}>← Chọn đề khác</button>
      <h1 className="mt-2 text-2xl font-bold text-slate-950">Đề kiểm tra {own} – Công nghệ {grade} – Đề số {number}</h1>
      <p className="mt-1 text-sm text-slate-600">Thời gian: 45 phút.<span className="print:hidden"> Đề do EngineLab soạn với hỗ trợ của AI để luyện tập; thầy cô duyệt lại trước khi lấy điểm.</span></p>
      {teacher && (
        <div className="mt-4 print:hidden">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="secondary-button" onClick={() => setShowKey((value) => !value)}>{showKey ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
            <button type="button" className="secondary-button" onClick={() => window.print()}>{showKey ? 'In đề kèm đáp án' : 'In đề'}</button>
          </div>
          <details className="fold mt-3"><summary>Ma trận đề</summary><div><Matrix exam={exam} titles={titles} /></div></details>
        </div>
      )}
      <div className="sticky top-20 z-20 my-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm print:hidden">
        {result ? (
          <>
            <p className="flex-1 font-bold text-slate-950">Trắc nghiệm: {points(result.objective)}/7 điểm</p>
            <button type="button" className="primary-button" onClick={start}>Làm lại</button>
          </>
        ) : (
          <>
            <p role="timer" aria-label="Thời gian còn lại" className="flex-1 text-xl font-bold text-slate-950">{clock(secondsLeft)}</p>
            <button type="button" className="primary-button" onClick={() => { setSubmitted(true); window.scrollTo(0, 0) }}>Nộp bài</button>
          </>
        )}
      </div>
      {result && <p className="mb-4 text-sm text-slate-700 print:hidden">Phần I đúng {result.multipleChoiceRight}/12 câu. Phần II đúng {result.trueFalseRight.join(', ')} trên 4 ý ở từng câu. Phần III (3 điểm): so bài làm với hướng dẫn chấm bên dưới hoặc nhờ thầy cô chấm.</p>}
      <ExamPaper exam={exam} teacher={teacher} answers={answers} setAnswers={setAnswers} submitted={submitted} reviewing={submitted || showKey} />
    </main>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bot, CalendarCheck, ClipboardCheck, FlaskConical, Gamepad2, House, Plug, Ruler, Sprout } from 'lucide-react'
import { lessonState } from '../components/ChapterMap'
import DemoButtons from '../components/DemoButtons'
import { JourneyToday } from '../components/JourneyPanel'
import { getSampleLessonsByCourse } from '../data/courseCatalog'
import { thcsPaths } from '../data/thcsCourses'
import { VR_LABS, labsForLesson } from '../data/vrLabs'
import { learningAPI } from '../services/api'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { isThcs } from '../utils/grades'
import { MODULES, isModule, useModule } from '../utils/modules'
import { canActAsTeacher } from '../utils/roles'
import { chooseSpace } from '../utils/space'

const BOOKS = {
  6: [House, 'Nhà ở, thực phẩm, trang phục, đồ điện', 'bg-orange-50 text-orange-700'],
  7: [Sprout, 'Trồng trọt, lâm nghiệp, chăn nuôi, thủy sản', 'bg-emerald-50 text-emerald-800'],
  8: [Ruler, 'Vẽ kĩ thuật, cơ khí, điện, thiết kế', 'bg-blue-50 text-blue-800'],
  9: [Plug, 'Hướng nghiệp và mô đun tự chọn', 'bg-violet-50 text-violet-800'],
}
const STATES = {
  mastered: ['Nắm chắc', 'bg-emerald-600'], done: ['Đã xong', 'bg-emerald-300'], learning: ['Đang học', 'bg-blue-400'], review: ['Cần ôn lại', 'bg-amber-400'], new: ['Chưa học', 'bg-slate-200'],
}

/** Home of the THCS platform: four books, then the chosen book chapter by chapter, each lesson with its lab and test. */
export default function ThcsHome() {
  const { user, isAuthenticated } = useAuthStore()
  const teacher = isAuthenticated && canActAsTeacher(user)
  const student = isAuthenticated && !teacher
  const [params, setParams] = useSearchParams()
  const asked = Number(params.get('lop'))
  const [kept, setKept] = useState(() => { const grade = startingGrade(user); return isThcs(grade) ? grade : 6 })
  const grade = isThcs(asked) ? asked : kept
  const { moduleId, setModule } = useModule()
  const [rows, setRows] = useState([])

  useEffect(() => { chooseSpace(user, 'thcs') }, [user])
  useEffect(() => {
    if (!student || !user?.id) return undefined
    let active = true
    // Without the server the book still opens, only without the marks of what was learnt
    learningAPI.getDashboard(user.id).then(({ data }) => active && setRows(data.lesson_progress || [])).catch(() => {})
    return () => { active = false }
  }, [student, user?.id])

  const byLesson = useMemo(() => new Map(rows.map((row) => [Number(row.lesson_id), row])), [rows])
  const path = thcsPaths.find((item) => item.grade_level === grade)
  const chapters = path.courses.filter((course) => !isModule(course.id) || course.id === moduleId)
  const choose = (value) => { setKept(value); rememberGrade(user, value); setParams({ lop: String(value) }, { replace: true }) }

  const tools = [
    ['/vr-lab', FlaskConical, 'Phòng lab', `${VR_LABS.filter((lab) => lab.to && lab.grade === grade).length} lab lớp ${grade}`],
    [`/de-thcs?grade=${grade}`, CalendarCheck, 'Đề giữa kì, cuối kì', 'Có ma trận, đáp án'],
    ['/ai-workspace', Bot, teacher ? 'Soạn bằng AI' : 'Hỏi AI', teacher ? 'Giáo án, phiếu, đề' : 'Gợi ý từng bước'],
    teacher ? ['/game-rooms', Gamepad2, 'Phòng quiz', 'Thi đua cả lớp'] : ['/practice-bank', ClipboardCheck, 'Luyện tập', 'Theo bài, theo chương'],
  ]

  return (
    <main className="page-container">
      {isAuthenticated ? <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Xin chào, {user?.full_name || user?.username}</h1> : (
        <header>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-700">EngineLab THCS</p>
          <h1 className="mt-2 max-w-2xl text-3xl font-black leading-tight text-slate-950 sm:text-4xl">Học Công nghệ 6, 7, 8, 9 theo đúng bài trong sách</h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">Mỗi bài có bài giảng, sơ đồ và kiểm tra nhanh; nhiều bài có phòng lab. Theo bộ sách Kết nối tri thức.</p>
          <p className="mt-5 text-sm font-semibold text-slate-700">Dùng thử ngay, không cần đăng kí</p>
          <DemoButtons className="mt-2" home="/thcs" />
        </header>
      )}

      <div role="group" aria-label="Chọn sách" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {thcsPaths.map(({ grade_level: value, title }) => {
          const [Icon, about, colour] = BOOKS[value]
          const on = value === grade
          return (
            <button key={value} type="button" aria-pressed={on} onClick={() => choose(value)} className={`rounded-xl border bg-white p-4 text-left transition ${on ? 'border-blue-800 ring-2 ring-blue-800' : 'border-slate-200 hover:border-blue-700'}`}>
              <span className={`grid h-11 w-11 place-items-center rounded-lg ${colour}`}><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></span>
              <strong className="mt-3 block text-lg text-slate-950">{title}</strong>
              <span className="mt-0.5 block text-sm leading-5 text-slate-600">{about}</span>
            </button>
          )
        })}
      </div>

      <nav aria-label={`Công cụ lớp ${grade}`} className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tools.map(([to, Icon, title, note]) => (
          <Link key={title} to={to} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-700">
            <Icon size={24} strokeWidth={1.7} className="shrink-0 text-blue-800" aria-hidden="true" />
            <span className="min-w-0"><strong className="block text-sm leading-5 text-slate-950">{title}</strong><span className="block text-xs text-slate-600">{note}</span></span>
          </Link>
        ))}
      </nav>

      <div className={`mt-8 grid gap-6 ${student ? 'lg:grid-cols-[minmax(0,1fr)_300px]' : ''}`}>
        <section className="min-w-0" aria-labelledby="book">
          <h2 id="book" className="text-xl font-bold text-slate-950">{path.title}</h2>
          {grade === 9 && (
            <div className="mt-3">
              <p className="text-sm text-slate-600">Mô đun lớp em học:</p>
              <div role="group" aria-label="Chọn mô đun" className="mt-1 flex flex-wrap gap-2">
                {MODULES.map(({ courseId, label }) => (
                  <button key={courseId} type="button" aria-pressed={courseId === moduleId} onClick={() => setModule(courseId)} className={`min-h-11 rounded-lg border px-3 text-sm font-semibold ${courseId === moduleId ? 'border-blue-800 bg-blue-800 text-white' : 'border-slate-300 bg-white text-slate-800 hover:border-blue-700'}`}>{label}</button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 space-y-5">
            {chapters.map((course) => (
              <section key={course.id} aria-labelledby={`c${course.id}`} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                  <h3 id={`c${course.id}`} className="font-bold text-slate-950">{course.title}</h3>
                  <span className="flex gap-4 text-sm font-semibold text-blue-800">
                    <Link to={`/courses/${course.id}/game`} className="hover:underline">Trò chơi</Link>
                    <Link to={`/courses/${course.id}/chapter-tests`} className="hover:underline">Kiểm tra chương</Link>
                  </span>
                </header>
                <ol className="divide-y divide-slate-100">
                  {getSampleLessonsByCourse(course.id).map((lesson) => {
                    const [state, colour] = STATES[lessonState(byLesson.get(lesson.id))]
                    const labs = labsForLesson(lesson.id)
                    return (
                      <li key={lesson.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5">
                        {student && <span title={state} className={`h-3 w-3 shrink-0 rounded-full ${colour}`}><span className="sr-only">{state}</span></span>}
                        <Link to={`/lessons/${lesson.id}`} className="min-w-0 flex-1 basis-56 py-1.5 font-semibold leading-6 text-slate-900 hover:text-blue-800">{isModule(course.id) ? lesson.title.replace(/^Bài \d+\. (.*) \(mô đun, (Bài \d+)\)$/, '$2. $1') : lesson.title}</Link>
                        <span className="flex flex-wrap gap-2 text-sm">
                          {labs.map((lab) => <Link key={lab.id} to={lab.to} title={lab.title} aria-label={`Phòng lab: ${lab.title}`} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-blue-50 px-2.5 font-semibold text-blue-900 hover:bg-blue-100"><FlaskConical size={15} aria-hidden="true" />Lab</Link>)}
                          <Link to={`/lessons/${lesson.id}/quiz`} aria-label={`Kiểm tra nhanh: ${lesson.title}`} className="inline-flex min-h-9 items-center rounded-lg border border-slate-300 px-2.5 font-semibold text-slate-800 hover:border-blue-700">Kiểm tra</Link>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </section>
            ))}
          </div>
        </section>
        {student && <aside className="studio-side-card self-start"><h2>Hôm nay</h2><JourneyToday userId={user.id} /></aside>}
      </div>
    </main>
  )
}

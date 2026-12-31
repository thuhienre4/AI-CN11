import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Bot, BriefcaseBusiness, ClipboardCheck, DraftingCompass, FlaskConical, Gamepad2, GraduationCap, Search, Sparkles, Wrench } from 'lucide-react'
import GradeTabs from '../components/GradeTabs'
import { JourneyToday } from '../components/JourneyPanel'
import { sampleCourses, getSampleLessonsByCourse } from '../data/courseCatalog'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { canActAsTeacher } from '../utils/roles'

const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')

// The tools that set EngineLab apart come first and large; the others stay one tap away
const STUDENT_FEATURES = [
  ['/vr-lab', FlaskConical, 'Phòng lab', 'Tự tay làm thí nghiệm', 'bg-blue-50 text-blue-800'],
  ['/ai-workspace', Bot, 'Hỏi AI', 'Gợi ý từng bước', 'bg-orange-50 text-orange-700'],
  ['/career', BriefcaseBusiness, 'Thử nghề', 'Một ngày làm nghề', 'bg-emerald-50 text-emerald-800'],
]
const TEACHER_FEATURES = [
  ['/ai-workspace', Bot, 'Soạn bằng AI', 'Giáo án, đề, phiếu', 'bg-orange-50 text-orange-700'],
  ['/game-rooms', Gamepad2, 'Phòng quiz', 'Thi đua cả lớp', 'bg-blue-50 text-blue-800'],
  ['/practice-bank', ClipboardCheck, 'Kho đề', 'Tạo và in đề', 'bg-emerald-50 text-emerald-800'],
]
const STUDENT_TILES = [
  ['/practice-bank', ClipboardCheck, 'Luyện tập'], ['/drawing-practice', DraftingCompass, 'Bản vẽ'], ['/classroom', GraduationCap, 'Lớp học'],
  ['/mechanical-workshop', Wrench, 'Xưởng cơ khí'], ['/game-demo', Sparkles, 'Ôn nhanh'],
]
const TEACHER_TILES = [
  ['/classroom', GraduationCap, 'Lớp học'], ['/vr-lab', FlaskConical, 'Phòng lab'], ['/drawing-practice', DraftingCompass, 'Bản vẽ'],
  ['/mechanical-workshop', Wrench, 'Xưởng cơ khí'], ['/career', BriefcaseBusiness, 'Thử nghề'],
]

export default function Dashboard() {
  const user = useAuthStore((state) => state.user)
  const teacher = canActAsTeacher(user)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const [query, setQuery] = useState('')
  const courses = useMemo(() => sampleCourses.filter((course) => Number(course.grade_level) === grade && normalize(course.title).includes(normalize(query.trim()))), [grade, query])
  const today = !teacher && user?.id

  return (
    <main className="studio-page">
      <h1 className="text-2xl font-bold sm:text-3xl">Xin chào, {user?.full_name || user?.username || 'bạn'}</h1>
      <nav aria-label="Tính năng nổi bật" className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
        {(teacher ? TEACHER_FEATURES : STUDENT_FEATURES).map(([to, Icon, title, line, colour], index) => (
          <Link to={to} key={to} className={`flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-700 sm:p-5 ${index === 0 ? 'col-span-2 sm:col-span-1' : ''}`}>
            <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${colour}`}><Icon size={28} strokeWidth={1.6} aria-hidden="true" /></span>
            <span className="min-w-0"><strong className="block text-lg font-bold leading-6 text-slate-950">{title}</strong><span className="block text-sm leading-5 text-slate-600">{line}</span></span>
          </Link>
        ))}
      </nav>
      <nav aria-label="Lối tắt" className="mt-2 grid grid-cols-5 gap-2 sm:mt-3 sm:gap-3">
        {(teacher ? TEACHER_TILES : STUDENT_TILES).map(([to, Icon, title]) => (
          <Link to={to} key={to} className="group grid min-w-0 place-items-center content-start gap-1.5 rounded-xl border border-slate-200 bg-white px-0.5 py-3 text-center hover:border-blue-700">
            <Icon size={24} strokeWidth={1.7} className="text-blue-800" />
            <span className="text-xs font-semibold leading-4 text-slate-900 sm:text-sm">{title}</span>
          </Link>
        ))}
      </nav>
      <div className={`mt-7 grid gap-6 ${today ? 'lg:grid-cols-[minmax(0,1fr)_300px]' : ''}`}>
        <section className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <GradeTabs value={grade} onChange={(value) => { setGrade(value); rememberGrade(user, value) }} />
            <label className="studio-search"><Search size={17} /><input aria-label="Tìm chương học" placeholder="Tìm chương…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          </div>
          <div className="studio-course-list">
            {courses.map((course, index) => (
              <Link to={`/courses/${course.id}`} key={course.id} className="studio-course">
                <span className="studio-course-number">{index + 1}</span>
                <div><h2 className="font-semibold">{course.title}</h2><p>{getSampleLessonsByCourse(course.id).length} bài</p></div>
                <ArrowRight size={18} />
              </Link>
            ))}
            {!courses.length && <div className="studio-empty">Không có chương nào khớp.</div>}
          </div>
        </section>
        {today && <aside className="studio-side-card self-start"><h2>Hôm nay</h2><JourneyToday userId={user.id} /></aside>}
      </div>
    </main>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarCheck, ClipboardList, GraduationCap, ListChecks, PencilRuler, Sparkles } from 'lucide-react'
import GradeTabs from '../components/GradeTabs'
import { chapterAssessments } from '../data/catalogQuestions'
import { sampleCourses } from '../data/courseCatalog'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { isThcs } from '../utils/grades'

export default function PracticeBank() {
  const user = useAuthStore((state) => state.user)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const tests = chapterAssessments.filter((item) => item.grade_level === grade)
  const big = [
    ['/lesson-test', ListChecks, 'Tự chọn bài', 'Một hoặc nhiều bài'],
    ...(isThcs(grade) ? [[`/de-thcs?grade=${grade}`, CalendarCheck, 'Đề định kì', 'Giữa kì, cuối kì']] : [[`/chapter-exam?grade=${grade}`, ClipboardList, 'Đề cả năm', 'Theo ma trận']]),
    ...(grade === 10 ? [['/chapter-exam?grade=10&scope=I', PencilRuler, '16 đề theo chương', 'Công nghệ 10']] : []),
    ...(isThcs(grade) ? [] : [['/thpt-exam', GraduationCap, 'Đề tốt nghiệp', '50 phút']]),
    ['/challenge', Sparkles, 'Thử thách', '5 câu mỗi ngày'],
  ]
  return (
    <main className="page-container">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-950">Luyện tập</h1>
        <GradeTabs value={grade} onChange={(value) => { setGrade(value); rememberGrade(user, value) }} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {big.map(([to, Icon, title, note]) => (
          <Link key={to} to={to} className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-700">
            <Icon size={28} strokeWidth={1.7} className="text-blue-800" />
            <h2 className="mt-3 font-bold text-slate-950">{title}</h2>
            <p className="text-xs text-slate-600">{note}</p>
          </Link>
        ))}
      </div>
      <h2 className="mb-3 mt-7 font-bold text-slate-950">Đề ngắn từng chương</h2>
      <div className="studio-course-list">
        {tests.map((test, index) => (
          <Link key={test.id} to={`/courses/${test.course_id}/chapter-tests`} className="studio-course">
            <span className="studio-course-number">{index + 1}</span>
            <div><h3>{sampleCourses.find((course) => course.id === Number(test.course_id))?.title || test.title}</h3><p>{test.questions.length} câu · {test.duration_minutes} phút</p></div>
            <ArrowRight size={18} />
          </Link>
        ))}
      </div>
    </main>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BOOKS, CHAPTER_EXAM, bankExam, blueprintSummary, sampleExam, scoreChapterExam } from '../data/chapterExams'
import { GRADE10_SCOPES, TESTS_PER_SCOPE, buildGrade10Test } from '../data/grade10ExamSets'
import { allThptQuestions } from '../data/thptQuestionBank'
import ExamPaper, { points } from '../components/assessment/ExamPaper'
import { useAuthStore } from '../store'
import { canActAsTeacher } from '../utils/roles'

const GRADES = [10, 11, 12]
const clock = (seconds) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
const percent = (value) => `${Math.round(value * 1000) / 10}`.replace('.', ',')

function Blueprint({ grade }) {
  const { rows, totals } = blueprintSummary(grade)
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="px-4 py-3 text-left text-sm font-black text-slate-950">
          Ma trận lớp {grade} – {BOOKS[grade]} (12 câu nhiều lựa chọn, 4 câu đúng – sai, 2 câu tự luận; 45 phút)
        </caption>
        <thead className="bg-slate-50 text-xs uppercase text-slate-600">
          <tr>
            <th className="px-3 py-2">Chương</th>
            <th className="px-3 py-2">Số bài</th>
            <th className="px-3 py-2">Nhiều lựa chọn B / H</th>
            <th className="px-3 py-2">Đúng – sai (ý a–d)</th>
            <th className="px-3 py-2">Tự luận</th>
            <th className="px-3 py-2">Điểm</th>
            <th className="px-3 py-2">% điểm / % bài</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.code} className="border-t border-slate-100">
              <td className="px-3 py-2 font-semibold text-slate-900">{row.code}. {row.title}</td>
              <td className="px-3 py-2">{row.lessonCount}</td>
              <td className="px-3 py-2">{row.mcB} / {row.mcH}</td>
              <td className="px-3 py-2">{row.tf.length ? row.tf.map((p) => p.split('').join('–')).join('; ') : '—'}</td>
              <td className="px-3 py-2">{row.essays ? `${row.essays} câu` : '—'}</td>
              <td className="px-3 py-2 font-semibold">{points(row.points.total)}</td>
              <td className="px-3 py-2">{percent(row.pointShare)} / {percent(row.lessonShare)}</td>
            </tr>
          ))}
          <tr className="border-t-2 border-slate-300 font-semibold">
            <td className="px-3 py-2">Tổng</td>
            <td className="px-3 py-2">{rows.reduce((s, r) => s + r.lessonCount, 0)}</td>
            <td className="px-3 py-2">{rows.reduce((s, r) => s + r.mcB, 0)} / {rows.reduce((s, r) => s + r.mcH, 0)}</td>
            <td className="px-3 py-2">{totals.trueFalse} câu</td>
            <td className="px-3 py-2">{totals.essays} câu</td>
            <td className="px-3 py-2">{points(totals.total)}</td>
            <td className="px-3 py-2">Biết {points(totals.B)} – Hiểu {points(totals.H)} – Vận dụng {points(totals.V)}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export default function ChapterExam() {
  const user = useAuthStore((state) => state.user)
  const teacher = canActAsTeacher(user)
  const [params] = useSearchParams()
  const linkedGrade = GRADES.find((value) => value === Number(params.get('grade'))) || 11
  const linkedScope = linkedGrade === 10 ? GRADE10_SCOPES.find((item) => item.id === params.get('scope'))?.id : null
  const [grade, setGrade] = useState(linkedGrade)
  const [source, setSource] = useState(linkedScope ? 'set' : 'sample')
  const [scope, setScope] = useState(linkedScope || 'I')
  const [testNumber, setTestNumber] = useState(1)
  const [seed, setSeed] = useState(() => Date.now())
  const [answers, setAnswers] = useState({ choice: {}, truth: {}, essay: {} })
  const [submitted, setSubmitted] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(CHAPTER_EXAM.minutes * 60)
  const [showKey, setShowKey] = useState(false)

  const exam = useMemo(
    () => {
      if (source === 'set') return buildGrade10Test(scope, testNumber)
      return source === 'bank' ? bankExam(grade, allThptQuestions(), seed) : sampleExam(grade)
    },
    [grade, source, seed, scope, testNumber],
  )
  const scopeInfo = GRADE10_SCOPES.find((item) => item.id === scope)
  const chapterTest = source === 'set' && scope !== 'year'

  const reset = (next = {}) => {
    if (next.grade) {
      setGrade(next.grade)
      // The numbered tests exist for grade 10 only
      if (next.grade !== 10 && source === 'set') setSource('sample')
    }
    if (next.source) setSource(next.source)
    if (next.scope) setScope(next.scope)
    if (next.testNumber) setTestNumber(next.testNumber)
    setSeed(Date.now())
    setAnswers({ choice: {}, truth: {}, essay: {} })
    setSubmitted(false)
    setShowKey(false)
    setSecondsLeft(CHAPTER_EXAM.minutes * 60)
  }

  useEffect(() => {
    if (submitted) return undefined
    const timer = setInterval(() => setSecondsLeft((left) => Math.max(left - 1, 0)), 1000)
    return () => clearInterval(timer)
  }, [submitted, seed, grade, source, scope, testNumber])

  useEffect(() => {
    if (secondsLeft === 0) setSubmitted(true)
  }, [secondsLeft])

  const reviewing = submitted || showKey
  const result = submitted ? scoreChapterExam(exam, answers) : null

  return (
    <div className="page-container">
      <header className="mb-4 print:mb-2">
        <p className="muted-label">Kiểm tra theo ma trận đề</p>
        <h1 className="mt-1 text-2xl font-black text-slate-950">{chapterTest ? `Đề kiểm tra ${scopeInfo.label}. ${scopeInfo.title} – lớp 10` : `Đề kiểm tra cuối năm theo chương – lớp ${grade}`}{source === 'set' && ` – Đề số ${testNumber}`}</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600 print:hidden">
          Cấu trúc theo Công văn 7991/BGDĐT-GDTrH: trắc nghiệm 7 điểm, tự luận 3 điểm; tỉ lệ Biết 40% – Hiểu 30% – Vận dụng 30%.
          Đề mẫu do EngineLab soạn với hỗ trợ của AI, chưa được tổ chuyên môn duyệt; dùng để luyện tập, không dùng để lấy điểm chính thức.
        </p>
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-2 print:hidden">
        <div className="studio-tabs" role="group" aria-label="Chọn khối">
          {GRADES.map((value) => (
            <button key={value} type="button" aria-pressed={grade === value} onClick={() => reset({ grade: value })}>Lớp {value}</button>
          ))}
        </div>
        <button type="button" className={source === 'sample' ? 'primary-button' : 'secondary-button'} onClick={() => reset({ source: 'sample' })}>Đề mẫu</button>
        <button type="button" className={source === 'bank' ? 'primary-button' : 'secondary-button'} onClick={() => reset({ source: 'bank' })}>Đề mới (Phần I từ ngân hàng)</button>
        {grade === 10 && (
          <button type="button" className={source === 'set' ? 'primary-button' : 'secondary-button'} onClick={() => reset({ source: 'set' })}>Bộ đề theo chương</button>
        )}
        {teacher && (
          <>
            <button type="button" className="secondary-button" onClick={() => setShowKey((value) => !value)}>{showKey ? 'Ẩn đáp án' : 'Xem đáp án'}</button>
            <button type="button" className="secondary-button" onClick={() => window.print()}>In đề</button>
          </>
        )}
      </div>

      {source === 'set' && (
        <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
          <div className="studio-tabs" role="group" aria-label="Chọn phạm vi đề">
            {GRADE10_SCOPES.map((item) => (
              <button key={item.id} type="button" aria-pressed={scope === item.id} title={`${item.title} (${item.lessons})`} onClick={() => reset({ scope: item.id, testNumber: 1 })}>{item.label}</button>
            ))}
          </div>
          <div className="studio-tabs" role="group" aria-label="Chọn đề số">
            {Array.from({ length: TESTS_PER_SCOPE }, (_, index) => index + 1).map((value) => (
              <button key={value} type="button" aria-pressed={testNumber === value} onClick={() => reset({ testNumber: value })}>Đề {value}</button>
            ))}
          </div>
        </div>
      )}

      {chapterTest ? (
        <p className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700 print:hidden">
          Phạm vi: {scopeInfo.lessons}. Cấu trúc: 12 câu nhiều lựa chọn (10 Biết, 2 Hiểu), 4 câu đúng – sai (6 ý Biết, 10 ý Hiểu), 2 câu tự luận (Vận dụng); 45 phút.
        </p>
      ) : (
        <section className="mb-6 print:hidden"><Blueprint grade={grade} /></section>
      )}

      <div className="sticky top-20 z-20 mb-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2 shadow-sm print:hidden">
        <p className="min-w-0 flex-1 text-sm text-slate-600">
          {source === 'set' ? 'Đề cố định: cả lớp chọn cùng số đề sẽ có cùng câu hỏi.' : source === 'bank' ? 'Phần I lấy ngẫu nhiên từ ngân hàng theo đúng số câu và mức độ của từng chương; Phần II, III giữ như đề mẫu.' : 'Đề mẫu theo ma trận.'}
        </p>
        {result ? (
          <p className="text-lg font-black text-slate-950">Trắc nghiệm: {points(result.objective)} / 7 điểm</p>
        ) : (
          <>
            <p role="timer" className="text-xl font-black text-slate-950">{clock(secondsLeft)}</p>
            <button type="button" className="primary-button" onClick={() => { setSubmitted(true); window.scrollTo(0, 0) }}>Nộp bài</button>
          </>
        )}
      </div>

      {result && (
        <section className="mb-4 rounded-lg border border-slate-200 bg-white p-4 text-sm print:hidden">
          <p>Phần I: đúng {result.multipleChoiceRight}/12 câu. Phần II: đúng {result.trueFalseRight.join(', ')} trên 4 ý ở từng câu.</p>
          <p className="mt-1 text-slate-600">Phần III (3 điểm) do giáo viên chấm theo hướng dẫn hiện dưới mỗi câu tự luận.</p>
          <button type="button" className="primary-button mt-3" onClick={() => reset({ source })}>Làm lại</button>
        </section>
      )}

      <ExamPaper exam={exam} teacher={teacher} answers={answers} setAnswers={setAnswers} submitted={submitted} reviewing={reviewing} />

      <p className="mt-6 text-sm print:hidden">
        <Link to="/practice-bank" className="font-semibold text-blue-700 hover:underline">← Về kho đề</Link>
      </p>
    </div>
  )
}

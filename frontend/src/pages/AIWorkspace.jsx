import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardPen, Lightbulb, PencilLine, Wrench } from 'lucide-react'
import GradeTabs from '../components/GradeTabs'
import LessonPicker from '../components/LessonPicker'
import { TEACHER_TASKS } from '../data/teacherTasks'
import { chatAPI } from '../services/api'
import { useAuthStore } from '../store'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { markdownToHtml, wordDocument } from '../utils/markdown'
import { canDraftAsTeacher } from '../utils/roles'

const studentTasks = [
  { id: 'explain', label: 'Hiểu bài', icon: Lightbulb },
  { id: 'review', label: 'Sửa bài làm', icon: Wrench },
  { id: 'practice', label: 'Luyện tập', icon: PencilLine },
]
// Lesson ids start with their grade (100203 is grade 10); lessons added by hand show in every grade
const gradeOf = (lesson) => { const grade = Math.floor(lesson.id / 10000); return [10, 11, 12].includes(grade) ? grade : null }
export default function AIWorkspace() {
  const user = useAuthStore((state) => state.user)
  const teacher = canDraftAsTeacher(user)
  const tasks = teacher ? TEACHER_TASKS : studentTasks
  const [task, setTask] = useState(tasks[0].id)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const [lessons, setLessons] = useState([])
  const [lessonId, setLessonId] = useState('')
  const [ticked, setTicked] = useState([])
  const [request, setRequest] = useState('')
  const [result, setResult] = useState(null)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingLessons, setLoadingLessons] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [reviewed, setReviewed] = useState(false)
  const [view, setView] = useState('preview')
  const current = tasks.find((item) => item.id === task) || tasks[0]
  const wholeGrade = current.scope === 'grade'
  const manyLessons = current.scope === 'lessons'
  const shownLessons = lessons.filter((lesson) => [grade, null].includes(gradeOf(lesson)))
  // A lesson of another grade is never sent by accident: outside the shown list the first one counts
  const chosenId = shownLessons.some((lesson) => String(lesson.id) === lessonId) ? lessonId : String(shownLessons[0]?.id || '')
  const tickedHere = shownLessons.filter((lesson) => ticked.includes(lesson.id)).map((lesson) => lesson.id)
  // For a whole grade any lesson that carries the grade tells the server which one
  const sentId = wholeGrade ? String(lessons.find((lesson) => gradeOf(lesson) === grade)?.id || '') : manyLessons ? String(tickedHere[0] || '') : chosenId

  const chooseTask = (id) => {
    if (id === task) return
    // A ready-made request belongs to its task; words the teacher wrote stay
    if (current.templates?.some(([, text]) => text === request)) setRequest('')
    setTask(id)
  }

  useEffect(() => {
    let active = true
    setLoadingLessons(true)
    setError('')
    chatAPI.workspaceLessons().then(({ data }) => {
      if (!active) return
      if (!Array.isArray(data)) throw new Error('Backend unavailable')
      setLessons(data)
      if (!data.length) setError('Chưa có bài học trên máy chủ. Hãy bổ sung bài học trước khi dùng AI.')
    }).catch(() => {
      if (active) setError('Chưa tải được bài học. Tính năng này cần máy chủ và tài khoản đăng nhập trực tuyến.')
    }).finally(() => { if (active) setLoadingLessons(false) })
    return () => { active = false }
  }, [retry])

  const generate = async (event) => {
    event.preventDefault()
    if (loading || !request.trim() || !sentId) return
    setLoading(true)
    setError('')
    try {
      const { data } = await chatAPI.generate({ lesson_id: Number(sentId), task, request: request.trim(), ...(manyLessons && { lesson_ids: tickedHere }) })
      setResult(data)
      setDraft(data.answer)
      setReviewed(false)
      setView('preview')
    } catch (error) {
      const detail = error.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Không tạo được nội dung. Vui lòng thử lại; bản nháp trước vẫn được giữ.')
    } finally { setLoading(false) }
  }

  const save = (content, type, extension) => {
    const url = URL.createObjectURL(new Blob([content], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = `enginelab-ai-${new Date().toISOString().slice(0, 10)}.${extension}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  // The file says it was made by AI; in Word this is a small note above the document
  const downloadWord = () => {
    const label = [
      'NỘI DUNG DO AI TẠO RA — EngineLab',
      'Bản nháp đã được giáo viên rà soát và chỉnh sửa trước khi sử dụng.',
      `Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`,
    ].join(' · ')
    const note = `<p class="ai-note">${label}</p>`
    const doc = wordDocument(draft, result.context.title).replace('<body>', `<body>${note}`)
    save(`\ufeff${doc}`, 'application/msword', 'doc')
  }

  const download = () => {
    const label = [
      'NỘI DUNG DO AI TẠO RA — EngineLab',
      result.is_draft ? 'Bản nháp đã được giáo viên rà soát và chỉnh sửa trước khi sử dụng.' : 'Cần đối chiếu với sách giáo khoa và giáo viên.',
      `Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`,
      `Ngữ cảnh: ${result.context.title}`,
    ].join('\n')
    save(`${label}\n\n${draft}`, 'text/plain;charset=utf-8', 'txt')
  }

  return <main className="page-container ai-studio">
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{teacher ? 'Trợ lý giảng dạy' : 'Gia sư của em'}</h1>
        <p role="note" className="mt-1 text-sm text-slate-600">
          {teacher
            ? 'AI chỉ soạn bản nháp, thầy cô rà soát và quyết định. Không nhập thông tin học sinh.'
            : 'Đây là AI, không phải giáo viên, và có thể sai. Hãy đối chiếu sách giáo khoa, không nhập thông tin cá nhân.'}
        </p>
      </div>
      {teacher && <Link to="/du-gio" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold"><ClipboardPen size={18} aria-hidden="true" /> Phiếu dự giờ</Link>}
    </header>
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={generate} className="rounded-2xl border bg-white p-5">
        <fieldset disabled={loading}>
          <legend className="mb-3 font-bold">{teacher ? 'Bạn cần hỗ trợ việc gì?' : 'Em muốn học như thế nào?'}</legend>
          <div className="grid grid-cols-3 gap-2">{tasks.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-pressed={task === id} onClick={() => chooseTask(id)} className={`grid min-h-[84px] place-items-center gap-1 rounded-xl border p-2 text-center text-sm font-semibold ${task === id ? 'border-teal-600 bg-teal-50' : 'border-slate-200'}`}>
            <Icon size={24} strokeWidth={1.8} aria-hidden="true" />{label}
          </button>)}</div>
          <div className="mt-5"><GradeTabs value={grade} onChange={(value) => { setGrade(value); rememberGrade(user, value) }} /></div>
          {manyLessons && <LessonPicker lessons={shownLessons} loading={loadingLessons} value={tickedHere} onChange={setTicked} />}
          {!wholeGrade && !manyLessons && <>
            <label htmlFor="ai-lesson" className="mt-4 block font-semibold">Bài học</label>
            <select id="ai-lesson" required value={chosenId} onChange={(event) => setLessonId(event.target.value)} className="mt-2 w-full rounded-lg border-slate-300" disabled={loadingLessons || !shownLessons.length}>
              {!shownLessons.length && <option value="">{loadingLessons ? 'Đang tải bài học…' : 'Chưa có bài học'}</option>}
              {shownLessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
            </select>
          </>}
          <label htmlFor="ai-request" className="mt-5 block font-semibold">{teacher ? 'Yêu cầu' : 'Câu hỏi hoặc bài làm của em'}</label>
          {current.templates && (
            <div className="mt-2 flex flex-wrap gap-2" aria-label="Mẫu yêu cầu">
              {current.templates.map(([label, text]) => (
                <button key={label} type="button" onClick={() => setRequest(text)} className="rounded-full border border-teal-300 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900">{label}</button>
              ))}
            </div>
          )}
          <textarea id="ai-request" required maxLength={6000} rows={5} value={request} onChange={(event) => setRequest(event.target.value)} placeholder={teacher ? 'Bấm một mẫu ở trên rồi sửa, hoặc tự viết.' : 'Ví dụ: Em chưa hiểu nguyên lí hoạt động. Hãy giải thích bằng một ví dụ đơn giản.'} className="mt-2 w-full rounded-lg border-slate-300" />
          {!teacher && <p className="mt-2 text-xs text-slate-500">Khi hỏi tiếp, hãy chép kèm câu trả lời trước.</p>}
          {current.basis && <details className="mt-2 text-sm text-slate-600"><summary className="cursor-pointer font-semibold">Soạn theo mẫu nào?</summary><p className="mt-1">{current.basis} Ghi trong yêu cầu nếu tổ dùng thông số khác.</p></details>}
          <button disabled={loading || !sentId || !request.trim()} className="mt-4 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white disabled:opacity-50">{loading ? 'AI đang xử lý…' : teacher ? 'Tạo bản nháp' : 'Nhờ AI hướng dẫn'}</button>
        </fieldset>
        {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        {!loadingLessons && !lessons.length && <button type="button" className="mt-3 underline" onClick={() => setRetry((value) => value + 1)}>Tải lại bài học</button>}
      </form>
      <section aria-label="Kết quả AI" aria-busy={loading} className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-bold">{(result ? result.is_draft : teacher) ? 'Bản nháp' : 'Hướng dẫn học tập'}</h2>
        {!result ? <p className="mt-4 text-slate-500">{teacher ? 'Nội dung sẽ xuất hiện tại đây. Bản nháp dài có thể mất 1–2 phút.' : 'AI sẽ dựa trên bài đã chọn và tiến độ của em để hướng dẫn. Hãy thử trả lời các câu hỏi AI đưa ra.'}</p> : <>
          <p className="my-3 text-sm text-slate-600">Ngữ cảnh đã gửi cho AI: {result.context.lesson_id ? <Link className="text-teal-700 underline" to={`/lessons/${result.context.lesson_id}`}>{result.context.title}</Link> : result.context.lesson_count ? `${result.context.lesson_count} bài (${result.context.title})` : `danh sách bài học ${result.context.title}`}. {!result.context.lesson_id && !result.context.lesson_count ? 'AI chỉ biết tên các bài; cần đối chiếu chương trình.' : result.context.has_content ? 'Đây là bài học được cung cấp, chưa phải xác nhận nguồn cho từng phát biểu.' : 'Bài học chưa có nội dung chi tiết; cần đối chiếu tài liệu.'}</p>
          {result.disclosure?.notice && <p className="mb-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900"><strong>Nội dung do AI tạo.</strong> {result.disclosure.notice}</p>}
          {result.privacy_redacted && <p className="mb-3 text-sm text-slate-600">Thông tin cá nhân trong yêu cầu đã được che trước khi gửi cho AI.</p>}
          {result.safety_referral && <p className="mb-3 text-sm font-semibold text-red-800">Đây là hướng dẫn an toàn soạn sẵn, không phải câu trả lời của AI.</p>}
          {result.is_draft && (
            <div className="mb-3 flex gap-2" role="group" aria-label="Cách xem bản nháp">
              {[['preview', 'Xem trước'], ['edit', 'Chỉnh sửa']].map(([value, label]) => (
                <button key={value} type="button" aria-pressed={view === value} onClick={() => setView(value)} className={`rounded-lg border px-3 py-1 text-sm font-semibold ${view === value ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-300'}`}>{label}</button>
              ))}
            </div>
          )}
          {result.is_draft && view === 'edit'
            ? <textarea aria-label="Chỉnh sửa bản nháp" rows={22} value={draft} onChange={(event) => setDraft(event.target.value)} className="w-full rounded-lg border-slate-300 font-mono text-sm leading-6" />
            // markdownToHtml escapes every piece of text before adding its own tags
            : <div className="ai-preview max-h-[70vh] overflow-y-auto break-words" dangerouslySetInnerHTML={{ __html: markdownToHtml(draft) }} />}
          {result.is_draft && <label className="mt-4 flex items-start gap-2 text-sm">
            <input type="checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} className="mt-1" />
            <span>Tôi đã kiểm tra tính chính xác, đáp án, thang điểm và mức độ phù hợp với học sinh.</span>
          </label>}
          <div className="mt-4 flex flex-wrap gap-2">
            {result.is_draft && <button type="button" onClick={downloadWord} disabled={!reviewed} className="rounded-lg bg-teal-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Tải Word (.doc)</button>}
            <button type="button" onClick={download} disabled={result.is_draft && !reviewed} className="rounded-lg border px-4 py-2 disabled:opacity-50">Tải văn bản (.txt)</button>
          </div>
          <p className="mt-3 text-xs text-slate-500">Nội dung tại đây chưa được lưu lâu dài. Hãy tải xuống trước khi rời trang.</p>
        </>}
      </section>
    </div>
  </main>
}

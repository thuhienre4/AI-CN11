import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardPen, Lightbulb, MessageSquarePlus, PencilLine, Wrench } from 'lucide-react'
import GradeTabs from '../components/GradeTabs'
import LessonPicker from '../components/LessonPicker'
import { TEACHER_TASKS } from '../data/teacherTasks'
import { chatAPI } from '../services/api'
import { useAuthStore } from '../store'
import { HELP_LABELS, HELP_LEVELS } from '../utils/helpLevels'
import { rememberGrade, startingGrade } from '../utils/gradeChoice'
import { gradeOfLessonId, isThcs } from '../utils/grades'
import { markdownToHtml, wordDocument } from '../utils/markdown'
import { canDraftAsTeacher } from '../utils/roles'

const studentTasks = [
  { id: 'explain', label: 'Hiểu bài', icon: Lightbulb },
  { id: 'review', label: 'Sửa bài làm', icon: Wrench },
  { id: 'practice', label: 'Luyện tập', icon: PencilLine },
]
// Lesson ids start with their grade (100203 is grade 10); lessons added by hand show in every grade
const gradeOf = (lesson) => gradeOfLessonId(lesson.id)

// A student's conversation: its id stays in this tab, the turns are kept by the server
const newSession = () => `workspace-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`}`
const sessionKey = (userId) => `ai-workspace-session-${userId}`

export default function AIWorkspace() {
  const user = useAuthStore((state) => state.user)
  const teacher = canDraftAsTeacher(user)
  const tasks = teacher ? TEACHER_TASKS : studentTasks
  const [task, setTask] = useState(tasks[0].id)
  const [grade, setGrade] = useState(() => startingGrade(user))
  const [lessons, setLessons] = useState([])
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
  const [turns, setTurns] = useState([])
  const [helpLevel, setHelpLevel] = useState('hint')
  const [nudged, setNudged] = useState(false)
  const session = useRef('')
  const picker = useRef(null)
  const lastTurn = useRef(null)
  const current = tasks.find((item) => item.id === task) || tasks[0]
  const wholeGrade = current.scope === 'grade'
  const optional = current.scope === 'optional'
  const shownLessons = lessons.filter((lesson) => [grade, null].includes(gradeOf(lesson)))
  // Ticks of another grade stay but are never sent by accident
  const tickedHere = shownLessons.filter((lesson) => ticked.includes(lesson.id)).map((lesson) => lesson.id)
  // For a whole grade any lesson that carries the grade tells the server which one
  const anyOfGrade = lessons.find((lesson) => gradeOf(lesson) === grade)?.id
  const sentId = wholeGrade ? anyOfGrade : tickedHere[0] || (optional ? anyOfGrade : undefined)

  const missing = [
    !sentId && (loadingLessons ? 'đợi tải bài học' : 'chọn bài học ở trên'),
    !request.trim() && (teacher ? 'nhập yêu cầu' : 'nhập câu hỏi'),
  ].filter(Boolean)

  useEffect(() => {
    if (teacher || !user?.id) return undefined
    let active = true
    session.current = sessionStorage.getItem(sessionKey(user.id)) || ''
    if (!session.current) return undefined
    chatAPI.conversation(user.id, session.current).then(({ data }) => {
      if (!active || !Array.isArray(data)) return
      setTurns([...data].sort((a, b) => a.id - b.id).map((row) => ({ id: row.id, question: row.user_message, answer: row.ai_response, helpLevel: row.help_level, safety: row.response_mode === 'safety' })))
    }).catch(() => {})
    return () => { active = false }
  }, [teacher, user?.id])

  const startOver = () => {
    session.current = ''
    sessionStorage.removeItem(sessionKey(user.id))
    setTurns([])
    setHelpLevel('hint')
    setError('')
  }

  const reportWrong = async (turn) => {
    const mark = (reported) => setTurns((current) => current.map((item) => (item === turn || item.id === turn.id ? { ...item, reported } : item)))
    mark(true)
    try { await chatAPI.feedback(turn.id, { rating: 'incorrect' }) } catch { mark(false) }
  }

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
    if (loading) return
    if (missing.length) {
      setNudged(true)
      if (!sentId) picker.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    setNudged(false)
    setLoading(true)
    setError('')
    const question = request.trim()
    if (!teacher && !session.current) {
      session.current = newSession()
      sessionStorage.setItem(sessionKey(user.id), session.current)
    }
    try {
      const { data } = await chatAPI.generate({ lesson_id: sentId, task, request: request.trim(), ...(!wholeGrade && { lesson_ids: tickedHere }), ...(!teacher && { session_id: session.current, help_level: helpLevel }) })
      if (!teacher) {
        setTurns((current) => [...current, { id: data.message_id, question, answer: data.answer, helpLevel: data.help_level, withheld: helpLevel === 'solution' && data.help_level === 'more_hint', safety: data.safety_referral, redacted: data.privacy_redacted }])
        setRequest('')
        setHelpLevel('hint')
        setTimeout(() => lastTurn.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
        return
      }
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

  // The question box stands in the form at first, then under the conversation, where the next question is asked
  const composer = <>
    <label htmlFor="ai-request" className="mt-5 block font-semibold">{teacher ? 'Yêu cầu' : turns.length ? 'Hỏi tiếp hoặc trả lời AI' : 'Câu hỏi hoặc bài làm của em'}</label>
    {current.templates && (
      <div className="mt-2 flex flex-wrap gap-2" aria-label="Mẫu yêu cầu">
        {current.templates.filter(([, text]) => !isThcs(grade) || !text.includes('tốt nghiệp')).map(([label, text]) => (
          <button key={label} type="button" onClick={() => setRequest(text)} className="rounded-full border border-teal-300 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-900">{label}</button>
        ))}
      </div>
    )}
    <textarea id="ai-request" maxLength={6000} rows={turns.length ? 3 : 5} value={request} onChange={(event) => setRequest(event.target.value)} placeholder={teacher ? 'Bấm một mẫu ở trên rồi sửa, hoặc tự viết.' : turns.length ? 'AI nhớ các câu trước, em cứ hỏi tiếp…' : 'Ví dụ: Em chưa hiểu nguyên lí hoạt động.'} className="mt-2 w-full rounded-lg border-slate-300" />
    {!teacher && (task !== 'practice' || turns.length > 0) && (
      <fieldset className="mt-2 flex flex-wrap items-center gap-2">
        <legend className="sr-only">Mức hỗ trợ</legend>
        {HELP_LEVELS.map(([value, label, hint]) => <button key={value} type="button" title={hint} aria-pressed={helpLevel === value} onClick={() => setHelpLevel(value)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${helpLevel === value ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-300 bg-white text-slate-700'}`}>{label}</button>)}
      </fieldset>
    )}
    {current.basis && <details className="mt-2 text-sm text-slate-600"><summary className="cursor-pointer font-semibold">Soạn theo mẫu nào?</summary><p className="mt-1">{current.basis} Ghi trong yêu cầu nếu tổ dùng thông số khác.</p></details>}
    <button disabled={loading} aria-describedby={missing.length ? 'ai-missing' : undefined} className={`mt-4 rounded-xl px-5 py-3 font-bold text-white disabled:opacity-50 ${missing.length ? 'bg-slate-400' : 'bg-teal-700'}`}>{loading ? 'AI đang xử lý…' : teacher ? 'Tạo bản nháp' : turns.length ? 'Gửi' : 'Nhờ AI hướng dẫn'}</button>
    {missing.length > 0 && !loading && <p id="ai-missing" role="status" className={`mt-2 text-sm font-semibold ${nudged ? 'text-red-700' : 'text-slate-600'}`}>Còn thiếu: {missing.join(', ')}.</p>}
  </>

  return <main className="page-container ai-studio">
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{teacher ? 'Trợ lý giảng dạy' : 'Gia sư của em'}</h1>
        <p role="note" className="mt-1 text-sm text-slate-600">
          {teacher
            ? 'AI soạn nháp, thầy cô duyệt. Không nhập thông tin học sinh.'
            : 'Đây là AI, có thể sai. Đối chiếu sách, không nhập thông tin cá nhân.'}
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
          {!wholeGrade && <div ref={picker} className={nudged && !sentId ? 'rounded-lg ring-2 ring-red-500 ring-offset-4' : ''}><LessonPicker lessons={shownLessons} loading={loadingLessons} value={tickedHere} onChange={setTicked} hint={optional ? 'Cả khối, hoặc tích bài' : undefined} /></div>}
          {!turns.length && composer}
        </fieldset>
        {error && !turns.length && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        {!loadingLessons && !lessons.length && <button type="button" className="mt-3 underline" onClick={() => setRetry((value) => value + 1)}>Tải lại bài học</button>}
      </form>
      {!teacher && turns.length > 0 && (
        <section aria-label="Cuộc trò chuyện với AI" aria-busy={loading} className="order-first rounded-2xl border bg-white p-5 lg:order-none">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Trò chuyện</h2>
            <button type="button" onClick={startOver} disabled={loading} className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50"><MessageSquarePlus size={16} aria-hidden="true" />Cuộc mới</button>
          </div>
          <ol className="mt-4 space-y-5">
            {turns.map((turn, index) => (
              <li key={turn.id || index} ref={index === turns.length - 1 ? lastTurn : undefined} className="scroll-mt-20 space-y-2">
                <p className="ml-8 whitespace-pre-line break-words rounded-xl bg-blue-800 px-4 py-3 text-white">{turn.question}</p>
                <div className="mr-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  {/* markdownToHtml escapes every piece of text before adding its own tags */}
                  <div className="ai-preview ai-chat break-words" dangerouslySetInnerHTML={{ __html: markdownToHtml(turn.answer || '') }} />
                  {turn.withheld && <p className="mt-2 text-sm text-amber-800">Lời giải mở sau khi em thử thêm. Trả lời câu hỏi ở trên trước nhé.</p>}
                  {turn.redacted && <p className="mt-2 text-xs text-slate-600">Thông tin cá nhân đã được che.</p>}
                  <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-slate-500">
                    <span>{turn.safety ? 'Hướng dẫn an toàn soạn sẵn' : `AI tạo${turn.helpLevel ? ` · ${HELP_LABELS[turn.helpLevel]}` : ''}`}</span>
                    {turn.id && !turn.safety && (turn.reported ? <span>Đã báo cho giáo viên.</span> : <button type="button" className="underline" onClick={() => reportWrong(turn)}>Báo sai</button>)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <form onSubmit={generate}><fieldset disabled={loading}>{composer}</fieldset></form>
          {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        </section>
      )}
      {(teacher || !turns.length) && <section aria-label="Kết quả AI" aria-busy={loading} className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-bold">{(result ? result.is_draft : teacher) ? 'Bản nháp' : 'Hướng dẫn học tập'}</h2>
        {!result ? <p className="mt-4 text-slate-500">{teacher ? 'Bản nháp hiện ở đây, có thể mất 1–2 phút.' : 'Câu trả lời hiện ở đây.'}</p> : <>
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
      </section>}
    </div>
  </main>
}

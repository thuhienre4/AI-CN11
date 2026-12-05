import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { chatAPI } from '../services/api'
import { useAuthStore } from '../store'
import { markdownToHtml, wordDocument } from '../utils/markdown'
import { canDraftAsTeacher } from '../utils/roles'

const studentTasks = [
  ['explain', 'Hiểu bài', 'Giải thích nội dung khó hiểu bằng ví dụ và câu hỏi gợi mở.'],
  ['review', 'Sửa lỗi bài làm', 'Phân tích bài làm của em và hướng dẫn cách sửa.'],
  ['practice', 'Luyện tập', 'Tạo câu hỏi theo bài học và kết quả học tập hiện có.'],
]
const teacherTasks = [
  ['lesson_plan', 'Soạn bài', 'Kế hoạch bài dạy theo Phụ lục IV – Công văn 5512.'],
  ['assessment', 'Tạo đề', 'Ma trận, bản đặc tả, đề và đáp án theo Công văn 7991.'],
  ['rubric', 'Tiêu chí đánh giá', 'Xây dựng tiêu chí và các mức đạt cho nhiệm vụ học tập.'],
]

// Ready-made requests a teacher can start from and then edit
const TEMPLATES = {
  lesson_plan: [
    ['1 tiết', 'Soạn kế hoạch bài dạy 1 tiết (45 phút) cho bài đã chọn, tích hợp năng lực số, có phiếu học tập và đáp án.'],
    ['2 tiết, tích hợp năng lực số', 'Soạn kế hoạch bài dạy 2 tiết cho bài đã chọn, dạy học theo nhóm, tích hợp năng lực số, có rubric đánh giá sản phẩm.'],
    ['Bài thực hành', 'Soạn kế hoạch bài dạy thực hành 2 tiết cho bài đã chọn, nêu rõ dụng cụ, quy trình, lưu ý an toàn và bảng kiểm đánh giá.'],
  ],
  assessment: [
    ['Giữa kì (CV 7991)', 'Soạn đề kiểm tra giữa học kì, 45 phút, theo Công văn 7991, không dùng trả lời ngắn. Phạm vi: [ghi các bài]. Đưa đủ ma trận, bản đặc tả, đề, đáp án và hướng dẫn chấm.'],
    ['15 phút', 'Soạn đề kiểm tra 15 phút cho bài đã chọn: 8 câu nhiều lựa chọn và 1 câu Đúng – Sai, có đáp án.'],
    ['Ôn thi tốt nghiệp', 'Soạn đề ôn thi tốt nghiệp THPT môn Công nghệ theo định dạng từ 2025 (24 câu nhiều lựa chọn, 4 câu Đúng – Sai), ưu tiên chương của bài đã chọn.'],
  ],
}

export default function AIWorkspace() {
  const user = useAuthStore((state) => state.user)
  const teacher = canDraftAsTeacher(user)
  const tasks = teacher ? teacherTasks : studentTasks
  const [task, setTask] = useState(tasks[0][0])
  const [lessons, setLessons] = useState([])
  const [lessonId, setLessonId] = useState('')
  const [request, setRequest] = useState('')
  const [result, setResult] = useState(null)
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingLessons, setLoadingLessons] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [reviewed, setReviewed] = useState(false)
  const [view, setView] = useState('preview')

  useEffect(() => {
    let active = true
    setLoadingLessons(true)
    setError('')
    chatAPI.workspaceLessons().then(({ data }) => {
      if (!active) return
      if (!Array.isArray(data)) throw new Error('Backend unavailable')
      setLessons(data)
      setLessonId(String(data[0]?.id || ''))
      if (!data.length) setError('Chưa có bài học trên máy chủ. Hãy bổ sung bài học trước khi dùng AI.')
    }).catch(() => {
      if (active) setError('Chưa tải được bài học. Tính năng này cần máy chủ và tài khoản đăng nhập trực tuyến.')
    }).finally(() => { if (active) setLoadingLessons(false) })
    return () => { active = false }
  }, [retry])

  const generate = async (event) => {
    event.preventDefault()
    if (loading || !request.trim() || !lessonId) return
    setLoading(true)
    setError('')
    try {
      const { data } = await chatAPI.generate({ lesson_id: Number(lessonId), task, request: request.trim() })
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
    <header className="mb-6 rounded-3xl bp-sheet-dark p-6 text-white">
      <p className="text-sm text-teal-300">EngineLab • Không gian AI</p>
      <h1 className="mt-2 text-3xl font-bold">{teacher ? 'Trợ lý giảng dạy' : 'Gia sư của em'}</h1>
      <p className="mt-3 text-slate-200">{teacher ? 'Chuẩn bị bài dạy, đề kiểm tra và tiêu chí đánh giá từ nội dung bài học.' : 'Chọn bài học, đặt câu hỏi và luyện tập từng bước.'}</p>
      <p role="note" className="mt-4 rounded-xl bg-white/10 p-3 text-sm text-slate-100">
        {teacher
          ? 'Nội dung do AI tạo chỉ là bản nháp hỗ trợ. Thầy cô quyết định cuối cùng và chịu trách nhiệm về nội dung giao cho học sinh; không nhập họ tên hay thông tin riêng của học sinh.'
          : 'Em đang làm việc với AI, không phải giáo viên. AI có thể sai — hãy tự suy nghĩ trước, đối chiếu sách giáo khoa và không nhập thông tin cá nhân.'}
      </p>
    </header>
    <div className="grid gap-6 lg:grid-cols-2">
      <form onSubmit={generate} className="rounded-2xl border bg-white p-5">
        <fieldset disabled={loading}>
          <legend className="mb-3 font-bold">{teacher ? 'Bạn cần hỗ trợ việc gì?' : 'Em muốn học như thế nào?'}</legend>
          <div className="grid gap-2 sm:grid-cols-3">{tasks.map(([value, label, description]) => <button key={value} type="button" aria-pressed={task === value} onClick={() => setTask(value)} className={`rounded-xl border p-3 text-left ${task === value ? 'border-teal-600 bg-teal-50' : 'border-slate-200'}`}>
            <strong className="block">{label}</strong><span className="mt-1 block text-xs text-slate-600">{description}</span>
          </button>)}</div>
          <label htmlFor="ai-lesson" className="mt-5 block font-semibold">Bài học</label>
          <select id="ai-lesson" required value={lessonId} onChange={(event) => setLessonId(event.target.value)} className="mt-2 w-full rounded-lg border-slate-300" disabled={loadingLessons || !lessons.length}>
            {!lessons.length && <option value="">{loadingLessons ? 'Đang tải bài học…' : 'Chưa có bài học'}</option>}
            {lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}
          </select>
          <label htmlFor="ai-request" className="mt-5 block font-semibold">{teacher ? 'Yêu cầu soạn nội dung' : 'Câu hỏi hoặc bài làm của em'}</label>
          {teacher && TEMPLATES[task] && (
            <div className="mt-2 flex flex-wrap gap-2" aria-label="Mẫu yêu cầu">
              {TEMPLATES[task].map(([label, text]) => (
                <button key={label} type="button" onClick={() => setRequest(text)} className="rounded-full border border-teal-300 bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-900">{label}</button>
              ))}
            </div>
          )}
          <textarea id="ai-request" required maxLength={6000} rows={7} value={request} onChange={(event) => setRequest(event.target.value)} placeholder={teacher ? 'Ví dụ: Soạn bài 45 phút, có hoạt động nhóm và câu hỏi cuối giờ.' : 'Ví dụ: Em chưa hiểu nguyên lí hoạt động. Hãy giải thích bằng một ví dụ đơn giản.'} className="mt-2 w-full rounded-lg border-slate-300" />
          <p className="mt-2 text-xs text-slate-500">Mỗi yêu cầu được xử lý riêng. Khi hỏi tiếp, hãy kèm phần trả lời hoặc bài làm cần trao đổi.</p>
          {teacher && ['lesson_plan', 'assessment'].includes(task) && (
            <p className="mt-2 text-xs text-slate-500">
              AI theo bộ quy tắc của trường: {task === 'lesson_plan' ? 'khung kế hoạch bài dạy Phụ lục IV – CV 5512 (4 hoạt động, mỗi hoạt động có mục tiêu, nội dung, sản phẩm, tổ chức thực hiện), tích hợp năng lực số theo Thông tư 02/2025 và CV 3456 (mã năng lực thành phần, mức Nâng cao 1, bảng địa chỉ tích hợp)' : 'CV 7991: trắc nghiệm 7 điểm (nhiều lựa chọn 3, Đúng – Sai 4), tự luận 3; Biết 40% – Hiểu 30% – Vận dụng 30%'}. Ghi trong yêu cầu nếu tổ chuyên môn dùng thông số khác. Bản nháp dài có thể mất 1–2 phút.
            </p>
          )}
          <button disabled={loading || !lessonId || !request.trim()} className="mt-4 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white disabled:opacity-50">{loading ? 'AI đang xử lý…' : teacher ? 'Tạo bản nháp' : 'Nhờ AI hướng dẫn'}</button>
        </fieldset>
        {error && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
        {!loadingLessons && !lessons.length && <button type="button" className="mt-3 underline" onClick={() => setRetry((value) => value + 1)}>Tải lại bài học</button>}
      </form>
      <section aria-label="Kết quả AI" aria-busy={loading} className="rounded-2xl border bg-white p-5">
        <h2 className="text-xl font-bold">{result?.is_draft ? 'Bản nháp có thể chỉnh sửa' : 'Hướng dẫn học tập'}</h2>
        {!result ? <p className="mt-4 text-slate-500">{teacher ? 'Nội dung sẽ xuất hiện tại đây. Bạn có thể chỉnh sửa và tải xuống để sử dụng.' : 'AI sẽ dựa trên bài đã chọn và tiến độ của em để hướng dẫn. Hãy thử trả lời các câu hỏi AI đưa ra.'}</p> : <>
          <p className="my-3 text-sm text-slate-600">Ngữ cảnh đã gửi cho AI: <Link className="text-teal-700 underline" to={`/lessons/${result.context.lesson_id}`}>{result.context.title}</Link>. {result.context.has_content ? 'Đây là bài học được cung cấp, chưa phải xác nhận nguồn cho từng phát biểu.' : 'Bài học chưa có nội dung chi tiết; cần đối chiếu tài liệu.'}</p>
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

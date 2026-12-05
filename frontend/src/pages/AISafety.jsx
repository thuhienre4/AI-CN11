import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { aiSafetyAPI } from '../services/api'

const RATING_LABELS = { incorrect: 'Báo sai kiến thức', inappropriate: 'Không phù hợp' }
const VERDICT_LABELS = { wrong: 'AI trả lời sai', ok: 'AI trả lời đúng' }
const OUTCOME_LABELS = {
  answered: 'Đã trả lời',
  own_key: 'Dùng khóa API riêng',
  fallback: 'Gợi ý soạn sẵn',
  safety: 'Hướng dẫn an toàn',
  blocked_limit: 'Hết lượt',
  blocked_exam: 'Chặn khi kiểm tra',
}
const DURATIONS = [15, 45, 90, 120]

const errorMessage = (error, fallback) => {
  const detail = error?.response?.data?.detail
  return typeof detail === 'string' ? detail : fallback
}
const formatTime = (value) => new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
const formatDateTime = (value) =>
  new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))

function ExamMode({ classes, onChanged }) {
  const [minutes, setMinutes] = useState(45)

  const start = async (className) => {
    try {
      await aiSafetyAPI.startExam({ class_name: className, minutes, reason: 'Kiểm tra' })
      toast.success(`Đã khóa AI cho lớp ${className} trong ${minutes} phút`)
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa bật được chế độ kiểm tra.'))
    }
  }

  const end = async (className) => {
    try {
      await aiSafetyAPI.endExam(className)
      toast.success(`Lớp ${className} dùng lại được AI`)
      onChanged()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa tắt được chế độ kiểm tra.'))
    }
  }

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold text-slate-950">Chế độ kiểm tra</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Khi lớp làm bài kiểm tra, khóa trợ lý AI cho học sinh của lớp đó. Hết thời gian, AI tự mở lại. Học sinh nhắn
        tin cần hỗ trợ khẩn cấp vẫn luôn nhận được hướng dẫn an toàn.
      </p>
      <label className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        Thời gian khóa
        <select value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} className="rounded-md border border-slate-300 px-2 py-1 text-sm">
          {DURATIONS.map((value) => <option key={value} value={value}>{value} phút</option>)}
        </select>
      </label>
      {classes.length === 0 ? (
        <p className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">Bạn chưa được gán lớp phụ trách.</p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
          {classes.map((item) => (
            <li key={item.class_name} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
              <span>
                <strong>Lớp {item.class_name}</strong>
                {item.paused_until
                  ? <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-900">AI khóa đến {formatTime(item.paused_until)}</span>
                  : <span className="ml-2 text-slate-500">AI đang mở</span>}
              </span>
              {item.paused_until
                ? <button type="button" className="secondary-button" onClick={() => end(item.class_name)}>Mở lại AI</button>
                : <button type="button" className="primary-button" onClick={() => start(item.class_name)}>Bắt đầu kiểm tra</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function FlaggedAnswer({ item, onReviewed }) {
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)

  const review = async (verdict) => {
    setSaving(true)
    try {
      await aiSafetyAPI.review(item.id, { verdict, note })
      toast.success('Đã lưu kết quả rà soát')
      onReviewed()
    } catch (error) {
      toast.error(errorMessage(error, 'Chưa lưu được.'))
      setSaving(false)
    }
  }

  const done = item.review_status !== 'open'
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-bold text-slate-950">
          {item.student}{item.student_class ? ` · ${item.student_class}` : ''}
          <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-800">{RATING_LABELS[item.rating] || item.rating}</span>
        </p>
        <p className="text-slate-500">{item.lesson_title ? `${item.lesson_title} · ` : ''}{formatDateTime(item.created_at)}</p>
      </div>
      <dl className="mt-3 space-y-2">
        <div><dt className="font-semibold text-slate-600">Câu hỏi</dt><dd className="whitespace-pre-line text-slate-900">{item.question}</dd></div>
        <div><dt className="font-semibold text-slate-600">Câu trả lời của AI</dt><dd className="max-h-60 overflow-y-auto whitespace-pre-line rounded-md bg-slate-50 p-2 text-slate-900">{item.answer}</dd></div>
        {item.student_note && <div><dt className="font-semibold text-slate-600">Học sinh ghi chú</dt><dd className="text-slate-900">{item.student_note}</dd></div>}
      </dl>
      {done ? (
        <p className="mt-3 text-slate-700">
          <strong>{VERDICT_LABELS[item.review_status]}</strong>{item.review_note ? `: ${item.review_note}` : ''}
          <span className="text-slate-500"> · {item.reviewed_by}{item.reviewed_at ? `, ${formatDateTime(item.reviewed_at)}` : ''}</span>
        </p>
      ) : (
        <div className="mt-3">
          <label htmlFor={`review-${item.id}`} className="font-semibold text-slate-700">Kiến thức đúng / ghi chú (bắt buộc khi AI sai)</label>
          <textarea id={`review-${item.id}`} rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
          <div className="mt-2 flex gap-2">
            <button type="button" disabled={saving} className="primary-button" onClick={() => review('wrong')}>AI trả lời sai</button>
            <button type="button" disabled={saving} className="secondary-button" onClick={() => review('ok')}>AI trả lời đúng</button>
          </div>
        </div>
      )}
    </li>
  )
}

export default function AISafety() {
  const [classes, setClasses] = useState([])
  const [flagged, setFlagged] = useState([])
  const [state, setState] = useState('open')
  const [usage, setUsage] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const [classResponse, flaggedResponse, usageResponse] = await Promise.all([
        aiSafetyAPI.examMode(),
        aiSafetyAPI.flagged(state),
        aiSafetyAPI.usage(),
      ])
      setClasses(classResponse.data)
      setFlagged(flaggedResponse.data)
      setUsage(usageResponse.data)
      setLoadError('')
    } catch (error) {
      setLoadError(errorMessage(error, 'Chưa tải được dữ liệu. Trang này cần máy chủ và tài khoản giáo viên đã xác minh.'))
    } finally {
      setIsLoading(false)
    }
  }, [state])

  useEffect(() => { load() }, [load])

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-950">An toàn AI</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Khóa AI khi lớp kiểm tra, rà soát câu trả lời học sinh báo sai và theo dõi mức sử dụng trong ngày (chỉ số lượt, không có nội dung).
      </p>
      {loadError && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{loadError}</p>}

      {!loadError && !isLoading && (
        <>
          {usage && (
            <section className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-xs font-semibold uppercase text-slate-500">Người dùng AI hôm nay</p><p className="mt-1 text-2xl font-bold">{usage.people}</p></div>
              {Object.entries(OUTCOME_LABELS).filter(([key]) => usage.outcomes[key]).map(([key, label]) => (
                <div key={key} className="rounded-lg border border-slate-200 bg-white p-4"><p className="text-xs font-semibold uppercase text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{usage.outcomes[key]}</p></div>
              ))}
            </section>
          )}

          <ExamMode classes={classes} onChanged={load} />

          <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-950">Câu trả lời bị báo ({flagged.length})</h2>
              <div className="flex gap-2" role="group" aria-label="Lọc">
                {[['open', 'Chưa xử lí'], ['done', 'Đã xử lí']].map(([value, label]) => (
                  <button key={value} type="button" aria-pressed={state === value} onClick={() => setState(value)} className={state === value ? 'primary-button' : 'secondary-button'}>{label}</button>
                ))}
              </div>
            </div>
            {flagged.length === 0 ? (
              <p className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                {state === 'open' ? 'Không có câu trả lời nào đang chờ rà soát.' : 'Chưa có câu trả lời nào được rà soát.'}
              </p>
            ) : (
              <ul className="mt-3 space-y-3">{flagged.map((item) => <FlaggedAnswer key={item.id} item={item} onReviewed={load} />)}</ul>
            )}
          </section>
        </>
      )}
    </main>
  )
}

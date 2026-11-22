import { useEffect, useState } from 'react'
import { assessmentAPI } from '../../services/api'
import { OBJECTIVE_LEVELS } from '../../utils/assessment'

const MAX_OBJECTIVES = 8

/** The student rates how well they reached each main point of the lesson; the teacher sees who needs support. */
export default function LessonSelfAssessment({ lessonId, objectives }) {
  const items = (objectives || []).slice(0, MAX_OBJECTIVES).map((text) => String(text).slice(0, 300))
  const [levels, setLevels] = useState([])
  const [note, setNote] = useState('')
  const [savedAt, setSavedAt] = useState(null)
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let active = true
    setLevels([])
    setNote('')
    setSavedAt(null)
    assessmentAPI.getSelfAssessment(lessonId).then(({ data }) => {
      if (!active || !data?.ratings) return
      const byObjective = new Map(data.ratings.map((rating) => [rating.objective, rating.level]))
      setLevels(items.map((text) => byObjective.get(text)))
      setNote(data.note || '')
      setSavedAt(data.created_at)
    }).catch(() => {})
    return () => { active = false }
    // items come from the lesson, which changes only with lessonId
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId])

  if (!items.length) return null
  const complete = items.every((_, index) => Number.isInteger(levels[index]))
  const needSupport = levels.filter((level) => level === 0).length

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    setStatus('')
    try {
      const { data } = await assessmentAPI.saveSelfAssessment(lessonId, {
        ratings: items.map((objective, index) => ({ objective, level: levels[index] })),
        note: note.trim(),
      })
      setSavedAt(data.created_at)
      setStatus(needSupport
        ? `Đã lưu. Giáo viên sẽ thấy ${needSupport} ý em chưa vững để hỗ trợ.`
        : 'Đã lưu. Em có thể tự đánh giá lại sau khi luyện tập thêm.')
    } catch {
      setStatus('Chưa lưu được. Tự đánh giá cần đăng nhập tài khoản trực tuyến.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel p-6" aria-labelledby="self-assessment-title">
      <p className="muted-label mb-1">Tự đánh giá</p>
      <h2 id="self-assessment-title" className="text-xl font-bold text-slate-950">Em đạt mục tiêu bài học đến đâu?</h2>
      <p className="mt-1 text-sm leading-6 text-slate-600">
        Chọn mức đúng với em ở từng ý chính. Không có đúng sai, kết quả không tính điểm; giáo viên dùng nó để biết ai cần hỗ trợ.
      </p>
      <form onSubmit={save} className="mt-4 space-y-4">
        {items.map((objective, index) => (
          <fieldset key={objective} className="rounded-lg border border-slate-200 p-3">
            <legend className="px-1 text-sm font-semibold text-slate-900">{index + 1}. {objective}</legend>
            <div className="mt-1 grid gap-2 sm:grid-cols-3">
              {OBJECTIVE_LEVELS.map((level, levelIndex) => (
                <label
                  key={level.label}
                  className={`cursor-pointer rounded-md border p-2 text-sm ${levels[index] === levelIndex ? 'border-blue-500 bg-blue-50' : 'border-slate-200'}`}
                >
                  <input
                    type="radio"
                    name={`objective-${index}`}
                    className="sr-only"
                    checked={levels[index] === levelIndex}
                    onChange={() => setLevels((current) => { const next = [...current]; next[index] = levelIndex; return next })}
                  />
                  <span className="block font-semibold text-slate-900">{level.label}</span>
                  <span className="block text-xs text-slate-500">{level.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <textarea
          aria-label="Điều em còn thắc mắc"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Điều em còn thắc mắc hoặc muốn thầy cô giải thích thêm (không bắt buộc)"
          maxLength={1000}
          rows="2"
          className="w-full rounded-md border-slate-300 px-3 py-2 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={!complete || saving} className="primary-button disabled:opacity-50">
            {saving ? 'Đang lưu…' : savedAt ? 'Cập nhật tự đánh giá' : 'Lưu tự đánh giá'}
          </button>
          {savedAt && !status && <span className="text-xs text-slate-500">Lần gần nhất: {new Date(savedAt).toLocaleString('vi-VN')}</span>}
          {status && <span role="status" className="text-sm text-slate-700">{status}</span>}
        </div>
      </form>
    </section>
  )
}

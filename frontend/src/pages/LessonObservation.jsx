import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuthStore } from '../store'
import { canDraftAsTeacher } from '../utils/roles'
import { wordDocument } from '../utils/markdown'
import { CRITERIA, OBSERVATION_GROUPS, formatScore, levelOf, observationDocument, scoreSteps, summary } from '../utils/observation'

const INFO_FIELDS = [['lesson', 'Tên bài dạy'], ['teacher', 'Giáo viên dạy'], ['className', 'Lớp'], ['period', 'Tiết'], ['date', 'Ngày'], ['observer', 'Người đánh giá']]

export default function LessonObservation() {
  const user = useAuthStore((state) => state.user)
  const [info, setInfo] = useState(() => ({ date: new Date().toLocaleDateString('vi-VN'), observer: user?.full_name || '' }))
  const [scores, setScores] = useState(() => CRITERIA.map(() => null))
  const [notes, setNotes] = useState(() => CRITERIA.map(() => ''))
  const result = summary(scores)

  if (!canDraftAsTeacher(user)) return <Navigate to="/" replace />

  const setAt = (setter, index, value) => setter((current) => current.map((item, position) => (position === index ? value : item)))
  const downloadWord = () => {
    const url = URL.createObjectURL(new Blob([`\ufeff${wordDocument(observationDocument(info, scores, notes), 'Phiếu đánh giá bài dạy')}`], { type: 'application/msword' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `phieu-du-gio-${new Date().toISOString().slice(0, 10)}.doc`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <main className="page-container">
    <header className="mb-5 flex items-center gap-3">
      <Link to="/ai-workspace" aria-label="Về trợ lý giảng dạy" className="rounded-md border border-slate-300 bg-white p-2.5"><ArrowLeft size={18} aria-hidden="true" /></Link>
      <div><h1 className="text-2xl font-bold">Phiếu dự giờ</h1><p className="text-sm text-slate-600">Phụ lục V – CV 5512</p></div>
    </header>

    <section aria-label="Thông tin tiết dạy" className="grid gap-3 rounded-md border bg-white p-4 sm:grid-cols-2 lg:grid-cols-3">
      {INFO_FIELDS.map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}
        <input value={info[key] || ''} maxLength={200} onChange={(event) => setInfo({ ...info, [key]: event.target.value })} className="mt-1 w-full rounded-md border-slate-300 font-normal" />
      </label>)}
    </section>

    {OBSERVATION_GROUPS.map(([group]) => <section key={group} aria-label={group} className="mt-4 rounded-md border bg-white p-4">
      <h2 className="text-lg font-bold">{group}</h2>
      {CRITERIA.map((item, index) => item.group === group && <div key={item.short} className="mt-3 grid gap-2 border-t border-slate-200 pt-3 md:grid-cols-[1fr_9rem_1fr] md:items-center">
        <details><summary className="cursor-pointer font-semibold">{item.short}</summary><p className="mt-1 text-sm text-slate-600">{item.text}</p></details>
        <div>
          <select aria-label={`Điểm: ${item.short}`} value={scores[index] ?? ''} onChange={(event) => setAt(setScores, index, event.target.value === '' ? null : Number(event.target.value))} className="w-full rounded-md border-slate-300">
            <option value="">– / {item.max}</option>
            {scoreSteps(item.max).map((score) => <option key={score} value={score}>{formatScore(score)} / {item.max}</option>)}
          </select>
          {scores[index] !== null && <small className="text-slate-600">{levelOf(scores[index], item.max)}</small>}
        </div>
        <input aria-label={`Ghi chú: ${item.short}`} placeholder="Ghi chú" maxLength={500} value={notes[index]} onChange={(event) => setAt(setNotes, index, event.target.value)} className="w-full rounded-md border-slate-300" />
      </div>)}
    </section>)}

    <section aria-label="Kết quả dự giờ" className="mt-4 rounded-md border bg-white p-4">
      <p aria-live="polite" className="text-xl font-bold">{formatScore(result.total)} / 20 · {result.rank || `đã chấm ${result.given}/12`}</p>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {[['strengths', 'Ưu điểm'], ['advice', 'Góp ý']].map(([key, label]) => <label key={key} className="text-sm font-semibold">{label}
          <textarea rows={3} maxLength={2000} value={info[key] || ''} onChange={(event) => setInfo({ ...info, [key]: event.target.value })} className="mt-1 w-full rounded-md border-slate-300 font-normal" />
        </label>)}
      </div>
      <button type="button" onClick={downloadWord} className="studio-button mt-3">Tải Word</button>
      <p className="mt-2 text-xs text-slate-500">Phiếu không lưu trên máy chủ. Tải về trước khi rời trang.</p>
    </section>
  </main>
}

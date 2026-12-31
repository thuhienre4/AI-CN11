import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabResult } from '../components/lab/LabParts'
import { MATERIALS, PARTS, TESTS, nameOf, telling, tryPoints } from '../simulations/materialLab'

const LESSON = 'Bài 3. Tổng quan về vật liệu cơ khí'
const LESSON_ID = 110201
const shuffle = (items) => items.map((item) => [Math.random(), item]).sort((a, b) => a[0] - b[0]).map(([, item]) => item)
const fresh = () => ({ order: shuffle(MATERIALS), at: 0, tests: [], misses: 0, wrong: [], rows: [], picked: null, start: Date.now(), end: null })

export default function MaterialLab() {
  const [lab, setLab] = useState(fresh)
  const total = MATERIALS.length + PARTS.length
  const identifying = lab.at < MATERIALS.length
  const sample = lab.order[lab.at]
  const part = PARTS[lab.at - MATERIALS.length]
  const done = lab.end !== null
  const answer = identifying ? sample?.id : part?.answer
  const right = lab.picked === answer
  const choose = (id) => setLab({ ...lab, picked: id, ...(id === answer ? {} : { misses: lab.misses + 1, wrong: [...lab.wrong, id] }) })
  const next = () => {
    const rows = [...lab.rows, [identifying ? `Mẫu ${lab.at + 1}` : part.name, nameOf(answer), lab.misses, tryPoints(lab.misses)]]
    setLab({ ...lab, rows, at: lab.at + 1, tests: [], misses: 0, wrong: [], picked: null, end: lab.at + 1 === total ? Date.now() : null })
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Nhận biết vật liệu" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : identifying ? `Mẫu ${lab.at + 1}/${MATERIALS.length}` : 'Chọn vật liệu cho chi tiết'}>{!done && <LabDots count={2} at={identifying ? 0 : 1} />}</LabHeader>
      {done ? (
        <LabResult lab="materials" title="Nhận biết vật liệu" lesson={LESSON} lessonId={LESSON_ID} points={lab.rows.reduce((sum, row) => sum + row[3], 0)} seconds={Math.round((lab.end - lab.start) / 1000)} head={['Nhiệm vụ', 'Vật liệu', 'Số lần sai', 'Điểm']} rows={lab.rows} onRestart={() => setLab(fresh())} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 space-y-3 self-start p-5">
            {identifying ? <>
              <h2 className="text-lg font-bold text-slate-950">Mẫu {lab.at + 1} là gì? Thử để biết</h2>
              <div className="grid gap-2">{TESTS.map((test) => {
                const shown = lab.tests.includes(test.id)
                return <button key={test.id} type="button" disabled={shown} onClick={() => setLab({ ...lab, tests: [...lab.tests, test.id] })} className={`flex min-h-12 items-center justify-between gap-3 rounded-lg border-2 px-3 text-left text-sm ${shown ? 'border-blue-200 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-400'}`}><span className="font-semibold">{test.name}</span><span className={shown ? 'text-right font-bold text-blue-900' : 'text-slate-500'}>{shown ? sample.results[test.id] : 'Thử'}</span></button>
              })}</div>
            </> : <>
              <p className="text-sm font-semibold text-slate-600">Chi tiết {lab.at - MATERIALS.length + 1}/{PARTS.length}</p>
              <h2 className="text-2xl font-bold text-slate-950">{part.name}</h2>
              <p className="rounded-lg bg-blue-50 p-4 font-semibold text-blue-950">Cần: {part.need}</p>
            </>}
          </section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            <h2 className="text-lg font-bold text-slate-950">{identifying ? 'Kết luận' : 'Chọn vật liệu'}</h2>
            <div className="grid grid-cols-2 gap-2">{MATERIALS.map((item) => <button key={item.id} type="button" disabled={right || lab.wrong.includes(item.id) || (identifying && !lab.tests.length)} onClick={() => choose(item.id)} className={`min-h-12 rounded-lg border-2 px-3 text-sm font-semibold ${right && item.id === answer ? 'border-emerald-600 bg-emerald-50' : lab.wrong.includes(item.id) ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-400 disabled:opacity-50'}`}>{item.name}</button>)}</div>
            {identifying && !lab.tests.length && <p className="text-sm text-slate-600">Làm ít nhất một phép thử trước khi kết luận.</p>}
            {lab.picked && !right && <LabNotice good={false}>{identifying ? `Chưa phải ${nameOf(lab.picked).toLowerCase()}. Phép thử giúp phân biệt: ${telling(lab.picked, answer).slice(0, 2).join(', ').toLowerCase()}.` : `${nameOf(lab.picked)} chưa đáp ứng đủ yêu cầu.`}</LabNotice>}
            {right && <LabNotice good>{identifying ? `Đúng, đây là ${nameOf(answer).toLowerCase()}. Đã dùng ${lab.tests.length} phép thử.` : part.why}</LabNotice>}
            {right && <button type="button" className="primary-button w-full" onClick={next}>{lab.at + 1 < total ? 'Tiếp theo' : 'Xem kết quả'}</button>}
          </section>
        </div>
      )}
    </main>
  )
}

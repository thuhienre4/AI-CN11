import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { LabDots, LabHeader, LabNotice, LabResult } from '../components/lab/LabParts'
import { MATERIALS, SHELF_MISSIONS, SUPPORTS, THICKNESSES, missionPoints, shelfAdvice, testShelf } from '../simulations/shelfLab'

const LESSON = 'Bài 18. Quy trình thiết kế kĩ thuật'
const LESSON_ID = 100302
const START = { material: 'mdf', thickness: 9, supports: 2 }
const BOOKS = ['#1d4ed8', '#047857', '#c2410c', '#7c3aed', '#be123c', '#0e7490']
const money = (value) => `${(value / 1000).toLocaleString('vi-VN')} nghìn`

function ShelfPicture({ design, mission, result }) {
  const wood = MATERIALS.find((item) => item.id === design.material)
  const [left, right, top] = [50, 550, 150]
  const spans = design.supports - 1
  const width = (right - left) / spans
  const thick = design.thickness * 0.9
  const broken = result && !result.checks.strong
  // Sag drawn about ten times too large, so millimetres can be seen
  const sag = result ? Math.min(60, result.sag * 4) : 0
  const drop = (x) => {
    const part = ((x - left) % width) / width
    return broken ? 70 * (1 - Math.abs(2 * part - 1)) : sag * 4 * part * (1 - part)
  }
  const count = Math.round(mission.load / 2.5)
  const book = Math.min(20, (right - left - 20) / count)
  const board = Array.from({ length: spans }, (_, index) => {
    const from = left + index * width
    return broken
      ? `M${from} ${top}L${from + width / 2 - 3} ${top + 70}V${top + 70 + thick}L${from} ${top + thick}ZM${from + width} ${top}L${from + width / 2 + 3} ${top + 70}V${top + 70 + thick}L${from + width} ${top + thick}Z`
      : `M${from} ${top}Q${from + width / 2} ${top + sag * 2} ${from + width} ${top}V${top + thick}Q${from + width / 2} ${top + thick + sag * 2} ${from} ${top + thick}Z`
  }).join('')
  return (
    <svg role="img" aria-label={`Kệ dài 1,2 m, ${wood.name} dày ${design.thickness} mm, ${design.supports} thanh đỡ${result ? (broken ? ', đã gãy' : `, võng ${result.sag.toFixed(1)} mm`) : ''}`} viewBox="0 0 600 300" className="w-full">
      <rect width="600" height="300" fill="#f1f5f9" />
      <path d="M0 280H600" stroke="#94a3b8" strokeWidth="4" />
      {Array.from({ length: design.supports }, (_, index) => <rect key={index} x={left + index * width - 6} y={top + thick} width="12" height={280 - top - thick} fill="#64748b" />)}
      <path d={board} fill={wood.colour} stroke="#7c5a2b" strokeWidth="1.5" className="transition-all duration-500 motion-reduce:transition-none" />
      {result && Array.from({ length: count }, (_, index) => {
        const x = left + 10 + index * ((right - left - 20) / count)
        const height = 48 + ((index * 7) % 4) * 7
        return <rect key={index} x={x} y={top - height + drop(x + book / 2)} width={book - 2} height={height} rx="1.5" fill={BOOKS[index % BOOKS.length]} />
      })}
    </svg>
  )
}

function Choice({ name, options, value, onChange }) {
  return (
    <div role="group" aria-label={name}>
      <p className="mb-1 text-sm font-semibold text-slate-700">{name}</p>
      <div className="flex flex-wrap gap-2">
        {options.map(([id, label]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)} className={`min-h-11 rounded-md border px-3 text-sm font-semibold ${value === id ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'}`}>{label}</button>)}
      </div>
    </div>
  )
}

function Gauge({ name, value, part, good }) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm"><span className="font-semibold text-slate-800">{name}</span><span className={`flex items-center gap-1 font-semibold ${good ? 'text-emerald-800' : 'text-red-700'}`}>{value}{good ? <Check size={16} aria-label="đạt" /> : <X size={16} aria-label="chưa đạt" />}</span></div>
      <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200"><div className={`h-full ${good ? 'bg-emerald-600' : 'bg-red-600'}`} style={{ width: `${Math.min(100, part * 100)}%` }} /></div>
    </div>
  )
}

export default function ShelfLab() {
  const [index, setIndex] = useState(0)
  const [design, setDesign] = useState(START)
  const [result, setResult] = useState(null)
  const [tests, setTests] = useState(0)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = SHELF_MISSIONS[index]
  const done = times.end !== null
  const cost = testShelf(design, mission).cost
  const change = (key) => (value) => { if (result?.passed) return; setDesign({ ...design, [key]: value }); setResult(null) }
  const test = () => { setTests(tests + 1); setResult(testShelf(design, mission)) }
  const next = () => {
    const points = missionPoints(tests)
    const wood = MATERIALS.find((item) => item.id === design.material).name
    setRows([...rows, [mission.name, `${wood} ${design.thickness} mm, ${design.supports} thanh`, tests, points]])
    if (index + 1 === SHELF_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setDesign(START); setResult(null); setTests(0)
  }
  const restart = () => { setIndex(0); setDesign(START); setResult(null); setTests(0); setRows([]); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Thử tải giá sách" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission.name}>{!done && <LabDots count={SHELF_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="shelf-test" title="Thử tải giá sách" lesson={LESSON} lessonId={LESSON_ID} points={Math.round(rows.reduce((sum, row) => sum + row[3], 0) / rows.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Kệ', 'Thiết kế', 'Số lần thử', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <section className="min-w-0 space-y-3">
            <div className="overflow-hidden rounded-xl border border-slate-200"><ShelfPicture design={design} mission={mission} result={result} /></div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold text-slate-900">
              <span className="rounded-md bg-white px-3 py-2 ring-1 ring-slate-200">Chịu {mission.load} kg sách</span>
              <span className={`rounded-md px-3 py-2 ring-1 ${cost > mission.budget ? 'bg-red-50 text-red-800 ring-red-200' : 'bg-white ring-slate-200'}`}>{money(cost)} / {money(mission.budget)} đồng</span>
            </div>
          </section>
          <section className="panel min-w-0 space-y-4 p-5">
            <Choice name="Vật liệu" value={design.material} onChange={change('material')} options={MATERIALS.map(({ id, name }) => [id, name])} />
            <Choice name="Độ dày (mm)" value={design.thickness} onChange={change('thickness')} options={THICKNESSES.map((item) => [item, item])} />
            <Choice name="Thanh đỡ" value={design.supports} onChange={change('supports')} options={SUPPORTS.map((item) => [item, item])} />
            {result && (
              <>
                <Gauge name="Lực chịu" value={`${Math.round(result.stressPart * 100)}%`} part={result.stressPart} good={result.checks.strong} />
                <Gauge name="Độ võng" value={result.checks.strong ? `${result.sag.toFixed(1).replace('.', ',')} / ${result.sagLimit.toLocaleString('vi-VN')} mm` : 'gãy'} part={result.checks.strong ? result.sag / result.sagLimit : 1} good={result.checks.strong && result.checks.stiff} />
                <Gauge name="Chi phí" value={money(result.cost)} part={result.cost / mission.budget} good={result.checks.cheap} />
                <LabNotice good={result.passed}>{shelfAdvice(result)}</LabNotice>
              </>
            )}
            {result?.passed
              ? <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < SHELF_MISSIONS.length ? 'Kệ tiếp theo' : 'Xem kết quả'}</button>
              : <button type="button" className="primary-button w-full" disabled={Boolean(result)} onClick={test}>Thử tải{tests > 0 && ` (lần ${tests + (result ? 0 : 1)})`}</button>}
            <p className="text-xs text-slate-500">Kệ dài 1,2 m, sâu 25 cm. Giá và độ bền là số liệu làm tròn để học.</p>
          </section>
        </div>
      )}
    </main>
  )
}

import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { FILTER_MISSIONS, LIMITS, MATERIALS, MAX_LAYERS, filterAdvice, filterCost, filterPoints, testFilter } from '../simulations/filterLab'

const LESSON = 'Bài 22. Dự án: Thiết kế sản phẩm đơn giản'
const LESSON_ID = 100306
const number = (value) => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
const layerOf = (id) => MATERIALS.find((item) => item.id === id)
/** From clear blue to muddy brown. */
const waterColour = ({ dirt, tint }) => {
  const mud = Math.min(1, dirt / 120 + tint / 150)
  return `rgb(${[[186, 146], [230, 98], [253, 46]].map(([clear, dirty]) => Math.round(clear + (dirty - clear) * mud)).join(',')})`
}

function FilterPicture({ layers, mission, result, onRemove }) {
  const height = 34
  return (
    <svg role="group" aria-label="Bình lọc, xếp từ trên xuống" viewBox="0 0 320 330" className="mx-auto max-h-[60vh] w-full">
      <rect x="80" y="10" width="160" height="50" fill={waterColour(mission.water)} />
      <text x="160" y="40" textAnchor="middle" fontSize="15" fontWeight="700" fill="#0f172a">{mission.name}</text>
      {Array.from({ length: MAX_LAYERS }, (_, index) => {
        const layer = layers[index] && layerOf(layers[index])
        const y = 60 + index * height
        const remove = () => onRemove(index)
        return layer
          ? <g key={index} role="button" tabIndex={0} aria-label={`Bỏ lớp ${index + 1}: ${layer.name}`} className="cursor-pointer" onClick={remove} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); remove() } }}>
              <rect x="80" y={y} width="160" height={height} fill={layer.colour} stroke="#0f172a" strokeWidth="0.8" />
              <text x="160" y={y + 22} textAnchor="middle" fontSize="14" fontWeight="600" fill={['manganese', 'carbon'].includes(layer.id) ? '#fff' : '#0f172a'}>{layer.name}</text>
              <text x="224" y={y + 22} textAnchor="middle" fontSize="15" fill={['manganese', 'carbon'].includes(layer.id) ? '#fff' : '#475569'}>×</text>
            </g>
          : <rect key={index} x="80" y={y} width="160" height={height} fill="#f8fafc" stroke="#cbd5e1" strokeDasharray="4 4" />
      })}
      <path d="M80 10V230L148 246V262H172V246L240 230V10" fill="none" stroke="#334155" strokeWidth="4" strokeLinejoin="round" />
      {result && <path d="M160 262V292" stroke={waterColour(result.water)} strokeWidth={Math.max(2, Math.min(12, result.flow))} />}
      <rect x="115" y="282" width="90" height="40" fill={result ? waterColour(result.water) : '#fff'} />
      <path d="M115 272V322H205V272" fill="none" stroke="#334155" strokeWidth="3" />
    </svg>
  )
}

export default function FilterLab() {
  const [index, setIndex] = useState(0)
  const [layers, setLayers] = useState([])
  const [result, setResult] = useState(null)
  const [tests, setTests] = useState(0)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const mission = FILTER_MISSIONS[index]
  const done = times.end !== null
  const passed = Boolean(result?.passed)
  const change = (next) => { if (passed) return; setLayers(next); setResult(null) }
  const test = () => { setTests(tests + 1); setResult(testFilter(layers, mission)) }
  const next = () => {
    const right = picked === mission.ask.answer
    setRows([...rows, [mission.name, layers.map((id) => layerOf(id).name).join(', '), tests, right ? 'Đúng' : 'Sai', filterPoints(tests, right)]])
    if (index + 1 === FILTER_MISSIONS.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setLayers([]); setResult(null); setTests(0); setPicked(null)
  }
  const restart = () => { setIndex(0); setLayers([]); setResult(null); setTests(0); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }
  const water = result?.water || mission.water
  const needs = [
    ['dirt', 'Độ đục', `≤ ${LIMITS.dirt} NTU`, number(water.dirt)],
    ['tint', 'Màu sắc', `≤ ${LIMITS.tint} TCU`, number(water.tint)],
    ['iron', 'Sắt', `≤ ${number(LIMITS.iron)} mg/l`, number(water.iron)],
    ['flow', 'Công suất', `≥ ${LIMITS.flow} lít/giờ`, result ? number(result.flow) : '–'],
    ['cost', 'Chi phí', `≤ ${mission.budget} nghìn`, number(filterCost(layers))],
  ]

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Bình lọc nước" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : mission.name}>{!done && <LabDots count={FILTER_MISSIONS.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="water-filter" title="Bình lọc nước" lesson={LESSON} lessonId={LESSON_ID} points={Math.round(rows.reduce((sum, row) => sum + row[4], 0) / rows.length)} seconds={Math.round((times.end - times.start) / 1000)} head={['Nguồn nước', 'Các lớp từ trên xuống', 'Số lần thử', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 self-start p-4">
            <FilterPicture layers={layers} mission={mission} result={result} onRemove={(at) => change(layers.filter((_, position) => position !== at))} />
            {!passed && (
              <div role="group" aria-label="Thêm lớp lọc" className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {MATERIALS.map((item) => <button key={item.id} type="button" disabled={layers.length === MAX_LAYERS} onClick={() => change([...layers, item.id])} className="flex min-h-12 items-center gap-2 rounded-lg border-2 border-slate-200 bg-white px-2 py-1 text-left text-sm font-semibold hover:border-slate-400 disabled:opacity-50">
                  <span aria-hidden="true" className="h-6 w-6 shrink-0 rounded border border-slate-400" style={{ background: item.colour }} /><span>{item.name}<span className="block text-xs font-normal text-slate-600">{item.price} nghìn</span></span>
                </button>)}
              </div>
            )}
          </section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            <h2 className="text-lg font-bold text-slate-950">Xếp các lớp lọc từ trên xuống</h2>
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b border-slate-300 text-slate-600"><th className="py-1">Yêu cầu</th><th>Cần đạt</th><th>{result ? 'Sau lọc' : 'Hiện tại'}</th></tr></thead>
              <tbody>{needs.map(([id, name, limit, value]) => (
                <tr key={id} className={`border-b border-slate-100 ${result ? (result.checks[id] ? 'text-emerald-800' : 'text-red-700') : 'text-slate-800'}`}>
                  <td className="py-2 font-semibold">{name}</td><td>{limit}</td>
                  <td className="font-semibold"><span className="flex items-center gap-1">{value}{result && (result.checks[id] ? <Check size={16} aria-label="đạt" /> : <X size={16} aria-label="chưa đạt" />)}</span></td>
                </tr>
              ))}</tbody>
            </table>
            {result && <LabNotice good={passed}>{filterAdvice(result)}</LabNotice>}
            {passed
              ? <LabQuestion {...mission.ask} picked={picked} onPick={setPicked} />
              : <button type="button" className="primary-button w-full" disabled={!layers.length || Boolean(result)} onClick={test}>Thử nghiệm{tests > 0 && ` (lần ${tests + (result ? 0 : 1)})`}</button>}
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < FILTER_MISSIONS.length ? 'Nguồn nước tiếp theo' : 'Xem kết quả'}</button>}
            <p className="text-xs leading-5 text-slate-600">Giới hạn theo Bảng 22.2, 22.3 SGK. Giá và khả năng lọc là số làm tròn để học. Nước lọc kiểu này chưa khử khuẩn, không uống trực tiếp.</p>
          </section>
        </div>
      )}
    </main>
  )
}

import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { CAR, DRIVES, GEARS, engineSpeed, gearPoints, judgeGear, needOf, pullOf } from '../simulations/gearboxLab'

const LESSON = 'Bài 22. Hệ thống truyền lực'
const LESSON_ID = 110702
const vn = (value) => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 })
const VERDICT = {
  weak: 'Lực kéo không đủ, xe ì ra. Cần số có tỉ số truyền lớn hơn.', stall: 'Động cơ quay quá chậm, rung và dễ chết máy. Về số thấp hơn.',
  race: 'Động cơ quay quá nhanh. Lên số cao hơn.', waste: 'Xe chạy được nhưng động cơ quay nhanh hơn cần thiết, tốn nhiên liệu. Thử số cao hơn.', good: 'Đúng số: đủ lực kéo, động cơ quay vừa phải.',
}

function CarPicture({ slope, gear, moving }) {
  const ratio = gear ? GEARS[gear - 1] : 1
  const small = 58 / (1 + ratio)
  const large = 58 - small
  const wheel = (cx, r, colour, label) => <g><circle cx={cx} cy="70" r={r} fill={colour} stroke="#334155" strokeWidth="2" strokeDasharray="5 3" /><circle cx={cx} cy="70" r="4" fill="#0f172a" /><text x={cx} y="146" textAnchor="middle" fontSize="12" fill="#334155">{label}</text></g>
  return (
    <svg role="img" aria-label={`Xe trên đường dốc ${slope}%${gear ? `, đang ở số ${gear}` : ''}`} viewBox="0 0 340 330" className="mx-auto max-h-[48vh] w-full">
      <text x="10" y="20" fontSize="14" fontWeight="700" fill="#0f172a">{gear ? `Số ${gear}: i = ${vn(ratio)}` : 'Chưa vào số'}</text>
      {wheel(130, small * 1.25, '#93c5fd', 'Trục vào')}{wheel(130 + 58 * 1.25, large * 1.25, '#fdba74', 'Trục ra')}
      <g transform={`rotate(${-Math.atan(slope / 100) * 57.3} 170 280)`}>
        <path d="M-30 290H380" stroke="#64748b" strokeWidth="8" />
        <g className={moving ? 'animate-pulse' : ''}><path d="M100 262V238Q100 232 108 230L132 226L152 202H206L226 228L246 234V262Z" fill="#1d4e79" /><path d="M156 208H176V226H142ZM182 208H203L217 226H182Z" fill="#dbeafe" /><circle cx="130" cy="266" r="19" fill="#0f172a" /><circle cx="216" cy="266" r="19" fill="#0f172a" /><circle cx="130" cy="266" r="8" fill="#cbd5e1" /><circle cx="216" cy="266" r="8" fill="#cbd5e1" /></g>
      </g>
    </svg>
  )
}

export default function GearboxLab() {
  const [index, setIndex] = useState(0)
  const [gear, setGear] = useState(null)
  const [misses, setMisses] = useState(0)
  const [picked, setPicked] = useState(null)
  const [rows, setRows] = useState([])
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const drive = DRIVES[index]
  const verdict = gear && judgeGear(gear, drive)
  const good = verdict === 'good'
  const done = times.end !== null
  const choose = (value) => { setGear(value); if (judgeGear(value, drive) !== 'good') setMisses(misses + 1) }
  const next = () => {
    const right = picked === drive.ask.answer
    setRows([...rows, [drive.name, `Số ${gear}`, misses + 1, right ? 'Đúng' : 'Sai', gearPoints(misses, right)]])
    if (index + 1 === DRIVES.length) { setTimes({ ...times, end: Date.now() }); return }
    setIndex(index + 1); setGear(null); setMisses(0); setPicked(null)
  }
  const restart = () => { setIndex(0); setGear(null); setMisses(0); setPicked(null); setRows([]); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Chọn số cho xe" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : drive.name}>{!done && <LabDots count={DRIVES.length} at={index} />}</LabHeader>
      {done ? (
        <LabResult lab="gearbox" title="Chọn số cho xe" lesson={LESSON} lessonId={LESSON_ID} points={rows.reduce((sum, row) => sum + row[4], 0)} seconds={Math.round((times.end - times.start) / 1000)} head={['Tình huống', 'Số đúng', 'Số lần thử', 'Câu hỏi', 'Điểm']} rows={rows} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 self-start p-4"><CarPicture slope={drive.slope} gear={gear} moving={good} /></section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            <h2 className="text-lg font-bold text-slate-950">{drive.name}</h2>
            <div role="group" aria-label="Cần số" className="grid grid-cols-5 gap-2">{GEARS.map((ratio, at) => <button key={ratio} type="button" disabled={good} aria-pressed={gear === at + 1} onClick={() => choose(at + 1)} className={`min-h-14 rounded-lg border-2 font-bold ${gear === at + 1 ? (good ? 'border-emerald-600 bg-emerald-50' : 'border-red-400 bg-red-50') : 'border-slate-200 bg-white hover:border-slate-400'}`}>{at + 1}<span className="block text-xs font-normal text-slate-600">i = {vn(ratio)}</span></button>)}</div>
            <table className="w-full text-left text-sm">
              <tbody>
                <tr className="border-b border-slate-100"><td className="py-2 font-semibold">Lực cần để chạy</td><td>{vn(Math.round(needOf(drive)))} N</td></tr>
                <tr className="border-b border-slate-100"><td className="py-2 font-semibold">Lực kéo ở số này</td><td>{gear ? `${vn(Math.round(pullOf(gear)))} N` : '–'}</td></tr>
                <tr><td className="py-2 font-semibold">Động cơ quay</td><td>{gear ? `${vn(engineSpeed(gear, drive.speed))} vòng/phút` : '–'} <span className="text-xs text-slate-600">(tốt: {vn(CAR.minSpeed)}–{vn(CAR.maxSpeed)})</span></td></tr>
              </tbody>
            </table>
            {verdict && <LabNotice good={good}>{VERDICT[verdict]}</LabNotice>}
            {good && <LabQuestion {...drive.ask} picked={picked} onPick={setPicked} />}
            {picked !== null && <button type="button" className="primary-button w-full" onClick={next}>{index + 1 < DRIVES.length ? 'Tình huống tiếp theo' : 'Xem kết quả'}</button>}
            <p className="text-xs leading-5 text-slate-600">Xe giả định: {vn(CAR.mass)} kg, mô men động cơ {CAR.torque} N.m, truyền lực chính {CAR.final}. Số liệu làm tròn để học, bỏ qua hao phí.</p>
          </section>
        </div>
      )}
    </main>
  )
}

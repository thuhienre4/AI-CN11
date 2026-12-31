import { useState } from 'react'
import { LabDots, LabHeader, LabNotice, LabQuestion, LabResult } from '../components/lab/LabParts'
import { BLANK, MAX_DEPTH, OPERATIONS, SAFETY, SPEEDS, SPEED_RANGE, TARGET, missPoints, safetyRight, turnPass } from '../simulations/turningLab'

const LESSON = 'Bài 9. Quy trình công nghệ gia công chi tiết'
const LESSON_ID = 110303
const TASKS = ['An toàn trước khi bật máy', 'Sắp xếp trình tự', 'Tiện xuống Ø30', 'Câu hỏi']
const ASK = { text: 'Phôi nhỏ dần khi tiện mà giữ nguyên số vòng quay thì tốc độ cắt', options: ['giảm dần', 'tăng dần', 'không đổi'], answer: 0, why: 'v = πDn/1000: đường kính D giảm thì v giảm.' }
const vn = (value) => value.toLocaleString('vi-VN', { maximumFractionDigits: 2 })
const ADVICE = {
  fast: ['Quá nhanh: dao nóng, mau mòn. Chọn số vòng quay nhỏ hơn.', false], slow: ['Quá chậm: bề mặt xấu, tốn thời gian. Chọn số vòng quay lớn hơn.', false],
  deep: [`Cắt sâu quá ${vn(MAX_DEPTH)} mm: dao có thể gãy.`, false], more: ['Tốt. Còn lượng dư, tiện tiếp.', true],
  scrap: ['Đường kính đã nhỏ hơn cho phép: phế phẩm, phải lấy phôi mới. Nhớ rằng đường kính giảm gấp đôi chiều sâu cắt.', false], done: ['Đạt Ø30 ± 0,05 mm!', true],
}

/** The shaft in the chuck: shows the operations done so far, or the diameter during turning. */
function LathePicture({ ops, diameter, spinning }) {
  const has = (id) => ops.includes(id)
  const main = (has('finish') ? 30 : has('rough') ? 31 : diameter || BLANK) * 2.6
  const small = has('step') ? 20 * 2.6 : main
  const right = has('face') ? 292 : 300
  const cy = 95
  return (
    <svg role="img" aria-label={`Phôi trên máy tiện${diameter ? `, đường kính ${vn(diameter)} mm` : ''}`} viewBox="0 0 340 190" className="w-full">
      <rect x="6" y="30" width="54" height="130" rx="5" fill="#475569" /><rect x="60" y="42" width="22" height="26" fill="#94a3b8" /><rect x="60" y="122" width="22" height="26" fill="#94a3b8" />
      <g className={spinning ? 'animate-pulse' : ''}>
        <rect x="62" y={cy - main / 2} width={(has('cut') ? 96 : 210) - 62} height={main} fill="#cbd5e1" stroke="#334155" strokeWidth="2" />
        <g transform={has('cut') ? 'translate(8 0)' : ''}><path d={`M${has('cut') ? 100 : 210} ${cy - main / 2}H210V${cy - small / 2}H${right - (has('chamfer') ? 6 : 0)}L${right} ${cy - small / 2 + (has('chamfer') ? 6 : 0)}V${cy + small / 2 - (has('chamfer') ? 6 : 0)}L${right - (has('chamfer') ? 6 : 0)} ${cy + small / 2}H210V${cy + main / 2}H${has('cut') ? 100 : 210}Z`} fill="#e2e8f0" stroke="#334155" strokeWidth="2" /></g>
      </g>
      <path d="M40 95H325" stroke="#1d4ed8" strokeDasharray="12 4 2 4" />
      <path d={`M250 ${cy + main / 2 + 2}l14 14v34h-22v-40Z`} fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
      <text x="272" y="182" fontSize="13" fill="#334155">Dao</text><text x="14" y="24" fontSize="13" fill="#334155">Mâm cặp</text>
    </svg>
  )
}

export default function TurningLab() {
  const [step, setStep] = useState(0)
  const [ticked, setTicked] = useState([])
  const [misses, setMisses] = useState([0, 0, 0])
  const [note, setNote] = useState(null)
  const [ops, setOps] = useState([])
  const [cut, setCut] = useState({ diameter: BLANK, speed: 560, depth: 1, state: null, v: null })
  const [picked, setPicked] = useState(null)
  const [times, setTimes] = useState({ start: Date.now(), end: null })
  const miss = () => setMisses(misses.map((value, index) => (index === step ? value + 1 : value)))
  const go = () => { setStep(step + 1); setNote(null) }
  const done = times.end !== null
  const points = [missPoints(20, misses[0]), missPoints(30, misses[1]), missPoints(40, misses[2]), picked === ASK.answer ? 10 : 0]

  const checkSafety = () => {
    if (safetyRight(ticked)) { setNote([true, 'Đúng. Găng tay và tay trần gần phôi quay đều có thể bị cuốn.']); return }
    miss()
    const bad = SAFETY.find((item) => !item.right && ticked.includes(item.id))
    setNote([false, bad ? `“${bad.text}” rất nguy hiểm: phần quay sẽ cuốn tay vào.` : 'Còn thiếu việc cần làm trước khi bật máy.'])
  }
  const order = (operation) => {
    if (operation.id === OPERATIONS[ops.length].id) { setOps([...ops, operation.id]); setNote([true, `${operation.name}: ${operation.why}`]); return }
    miss()
    setNote([false, operation.id === 'cut' ? 'Cắt đứt bây giờ thì không còn chỗ kẹp để tiện tiếp.' : `Chưa phải lúc “${operation.name}”. Nghĩ xem bề mặt nào phải có trước.`])
  }
  const pass = () => {
    const result = turnPass(cut.diameter, cut.depth, cut.speed)
    if (['fast', 'slow', 'deep', 'scrap'].includes(result.state)) miss()
    setCut({ ...cut, ...result, diameter: result.state === 'scrap' ? BLANK : result.diameter })
  }
  const restart = () => { setStep(0); setTicked([]); setMisses([0, 0, 0]); setNote(null); setOps([]); setCut({ diameter: BLANK, speed: 560, depth: 1, state: null, v: null }); setPicked(null); setTimes({ start: Date.now(), end: null }) }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <LabHeader title="Tiện trục bậc" lesson={LESSON} lessonId={LESSON_ID} task={done ? '' : TASKS[step]}>{!done && <LabDots count={TASKS.length} at={step} />}</LabHeader>
      {done ? (
        <LabResult lab="turning" title="Tiện trục bậc" lesson={LESSON} lessonId={LESSON_ID} points={points.reduce((sum, value) => sum + value, 0)} seconds={Math.round((times.end - times.start) / 1000)} head={['Nhiệm vụ', 'Số lần sai', 'Điểm']} rows={TASKS.map((name, index) => [name, index < 3 ? misses[index] : picked === ASK.answer ? 0 : 1, points[index]])} onRestart={restart} />
      ) : (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <section className="panel min-w-0 self-start p-4"><LathePicture ops={step === 1 ? ops : []} diameter={step >= 2 ? cut.diameter : null} spinning={step === 2 && cut.state === 'more'} /></section>
          <section className="panel min-w-0 space-y-4 self-start p-5">
            {step === 0 && <>
              <h2 className="text-lg font-bold text-slate-950">Chọn mọi việc phải làm trước khi bật máy</h2>
              <div className="grid gap-2 sm:grid-cols-2">{SAFETY.map((item) => <label key={item.id} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 px-3 text-sm font-semibold ${ticked.includes(item.id) ? 'border-blue-700 bg-blue-50' : 'border-slate-200'}`}><input type="checkbox" className="h-5 !min-h-0 w-5 shrink-0 rounded" disabled={note?.[0]} checked={ticked.includes(item.id)} onChange={() => { setNote(null); setTicked(ticked.includes(item.id) ? ticked.filter((id) => id !== item.id) : [...ticked, item.id]) }} />{item.text}</label>)}</div>
              {note && <LabNotice good={note[0]}>{note[1]}</LabNotice>}
              <button type="button" className="primary-button w-full" disabled={!ticked.length || note?.[0] === false} onClick={note?.[0] ? go : checkSafety}>{note?.[0] ? 'Tiếp theo' : 'Kiểm tra'}</button>
            </>}
            {step === 1 && <>
              <h2 className="text-lg font-bold text-slate-950">Bước {Math.min(ops.length + 1, OPERATIONS.length)} làm gì?</h2>
              <p className="text-sm text-slate-600">Trục bậc: thân Ø30, đầu Ø20, vát mép.</p>
              <div className="grid grid-cols-2 gap-2">{[3, 5, 0, 4, 2, 1].map((index) => OPERATIONS[index]).map((item) => <button key={item.id} type="button" disabled={ops.includes(item.id)} onClick={() => order(item)} className={`min-h-12 rounded-lg border-2 px-3 text-sm font-semibold ${ops.includes(item.id) ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white hover:border-slate-400'}`}>{ops.includes(item.id) ? `${ops.indexOf(item.id) + 1}. ` : ''}{item.name}</button>)}</div>
              {note && <LabNotice good={note[0]}>{note[1]}</LabNotice>}
              {ops.length === OPERATIONS.length && <button type="button" className="primary-button w-full" onClick={go}>Tiếp theo</button>}
            </>}
            {step === 2 && <>
              <h2 className="text-lg font-bold text-slate-950">Đường kính: {vn(cut.diameter)} mm → cần {TARGET} ± 0,05 mm</h2>
              <div role="group" aria-label="Số vòng quay"><p className="text-sm font-bold">Số vòng quay (vòng/phút)</p><div className="mt-1 grid grid-cols-4 gap-2">{SPEEDS.map((speed) => <button key={speed} type="button" aria-pressed={cut.speed === speed} disabled={cut.state === 'done'} onClick={() => setCut({ ...cut, speed, state: null })} className={`min-h-11 rounded-lg border-2 text-sm font-semibold ${cut.speed === speed ? 'border-blue-700 bg-blue-50' : 'border-slate-200 bg-white'}`}>{speed}</button>)}</div></div>
              <label className="block text-sm font-bold">Chiều sâu cắt: {vn(cut.depth)} mm<input type="range" min="0.25" max="2.5" step="0.25" value={cut.depth} disabled={cut.state === 'done'} onChange={(event) => setCut({ ...cut, depth: Number(event.target.value), state: null })} className="mt-2 w-full" /></label>
              <p className="text-sm text-slate-600">Tốc độ cắt thép hợp lí: {SPEED_RANGE[0]}–{SPEED_RANGE[1]} m/phút, v = πDn/1000.{cut.state && ` Vừa rồi: ${Math.round(cut.v)} m/phút.`}</p>
              {cut.state && <LabNotice good={ADVICE[cut.state][1]}>{ADVICE[cut.state][0]}</LabNotice>}
              <button type="button" className="primary-button w-full" onClick={cut.state === 'done' ? go : pass}>{cut.state === 'done' ? 'Tiếp theo' : 'Tiện một lát'}</button>
            </>}
            {step === 3 && <>
              <LabQuestion {...ASK} picked={picked} onPick={setPicked} />
              {picked !== null && <button type="button" className="primary-button w-full" onClick={() => setTimes({ ...times, end: Date.now() })}>Xem kết quả</button>}
            </>}
          </section>
        </div>
      )}
    </main>
  )
}
